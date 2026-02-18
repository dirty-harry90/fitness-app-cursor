import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Search, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FoodApiService, EnhancedFoodItem } from '@/services/foodApiService';
import { cn } from '@/utils';

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onFoodFound: (food: EnhancedFoodItem) => void;
  className?: string;
}

export default function BarcodeScanner({ 
  isOpen, 
  onClose, 
  onFoodFound,
  className 
}: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastScannedBarcode, setLastScannedBarcode] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen && isScanning) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, isScanning]);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Use back camera
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setError('Unable to access camera. Please check permissions or try manual entry.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (!context) return null;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    return canvas.toDataURL('image/jpeg');
  };

  const scanBarcode = async (barcode: string) => {
    if (barcode === lastScannedBarcode) return; // Prevent duplicate scans
    
    setIsLoading(true);
    setError(null);
    setLastScannedBarcode(barcode);
    
    try {
      const food = await FoodApiService.getFoodByBarcode(barcode);
      
      if (food) {
        onFoodFound(food);
        onClose();
      } else {
        setError('Product not found in database. Try searching manually.');
      }
    } catch (err) {
      console.error('Barcode scan error:', err);
      setError('Failed to fetch product information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualBarcodeSubmit = async () => {
    if (!manualBarcode.trim()) {
      setError('Please enter a barcode');
      return;
    }
    
    await scanBarcode(manualBarcode.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleManualBarcodeSubmit();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={cn("fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4", className)}>
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-semibold">Scan Barcode</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Camera Scanner */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Camera Scanner</h3>
              <Button
                variant={isScanning ? "danger" : "primary"}
                onClick={() => setIsScanning(!isScanning)}
                disabled={isLoading}
              >
                <Camera className="h-4 w-4 mr-2" />
                {isScanning ? 'Stop Scanning' : 'Start Camera'}
              </Button>
            </div>
            
            {isScanning && (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-64 bg-gray-100 rounded-lg object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-2 border-blue-500 border-dashed rounded-lg w-48 h-32 flex items-center justify-center">
                    <p className="text-white text-sm bg-black bg-opacity-50 px-2 py-1 rounded">
                      Position barcode here
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {!isScanning && (
              <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Click "Start Camera" to begin scanning</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Manual Entry */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Manual Entry</h3>
            <div className="flex space-x-2">
              <input
                type="text"
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter barcode number..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <Button
                onClick={handleManualBarcodeSubmit}
                disabled={isLoading || !manualBarcode.trim()}
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
          </div>
          
          {/* Error Message */}
          {error && (
            <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Searching database...</span>
            </div>
          )}
          
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h4 className="font-medium text-blue-900 mb-2">How to use:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Use the camera scanner to scan product barcodes automatically</li>
              <li>• Or manually enter the barcode number in the text field</li>
              <li>• The app will search Open Food Facts database for product information</li>
              <li>• Once found, the product will be added to your food log</li>
            </ul>
          </div>
          
          {/* Data Source Info */}
          <div className="text-xs text-gray-500 text-center">
            Powered by Open Food Facts - A collaborative database of food products from around the world
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
