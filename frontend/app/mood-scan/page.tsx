'use client';

import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  HStack,
  Card,
  CardBody,
  useToast,
  Badge,
  List,
  ListItem,
  ListIcon,
  Divider,
  Center,
  Spinner,
} from '@chakra-ui/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useState, useRef, useEffect } from 'react';
import { MdCamera, MdRefresh, MdCheckCircle } from 'react-icons/md';
import { scanMood, MoodScanResponse } from '@/lib/api';

export default function MoodScanPage() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<MoodScanResponse | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();

  // Start camera
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraReady(true);
        };
      }
      
      toast({
        title: 'Camera ready!',
        description: 'Click "Scan Mood" to analyze',
        status: 'success',
        duration: 2000,
      });
    } catch (error: any) {
      console.error('Camera error:', error);
      toast({
        title: 'Camera access denied',
        description: 'Please allow camera access to use this feature',
        status: 'error',
        duration: 5000,
      });
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraReady(false);
    }
  };

  // Capture and analyze
  const handleScan = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    try {
      setScanning(true);

      // Capture frame from video
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Could not get canvas context');
      }

      ctx.drawImage(video, 0, 0);
      
      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      console.log('Sending image for mood analysis...');
      
      // Send to backend
      const response = await scanMood({
        image_data: imageData,
        user_id: 'demo-user',
      });
      
      console.log('Mood analysis result:', response);
      setResult(response);
      
      toast({
        title: 'Scan complete!',
        description: `Mood detected: ${response.mood_label}`,
        status: 'success',
        duration: 3000,
      });
      
    } catch (error: any) {
      console.error('Scan error:', error);
      toast({
        title: 'Scan failed',
        description: error.message || 'Failed to analyze mood',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setScanning(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const getMoodColor = (label: string) => {
    const lower = label.toLowerCase();
    if (lower.includes('happy') || lower.includes('excited')) return 'green';
    if (lower.includes('sad') || lower.includes('stressed')) return 'red';
    if (lower.includes('calm')) return 'blue';
    if (lower.includes('anxious')) return 'orange';
    return 'gray';
  };

  return (
    <DashboardLayout>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8} align="stretch">
          {/* Header */}
          <Box>
            <Heading size="lg" mb={2}>Mood Scan 🎭</Heading>
            <Text color="gray.600">
              Use your webcam to detect your current mood and get personalized wellness tips
            </Text>
          </Box>

          <HStack spacing={8} align="flex-start" flexWrap="wrap">
            {/* Camera Card */}
            <Card flex="1" minW="400px">
              <CardBody>
                <VStack spacing={4}>
                  <Heading size="md">Camera</Heading>
                  
                  {/* Video/Canvas */}
                  <Box position="relative" w="100%" bg="gray.900" borderRadius="lg" overflow="hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{
                        width: '100%',
                        height: 'auto',
                        display: stream ? 'block' : 'none',
                        transform: 'scaleX(-1)', // Mirror effect
                      }}
                    />
                    <canvas
                      ref={canvasRef}
                      style={{ display: 'none' }}
                    />
                    
                    {!stream && (
                      <Center h="300px" flexDirection="column">
                        <MdCamera size={64} color="#CBD5E0" />
                        <Text mt={4} color="gray.400">Camera not started</Text>
                      </Center>
                    )}
                  </Box>

                  {/* Camera Controls */}
                  <HStack w="full">
                    {!stream ? (
                      <Button
                        colorScheme="blue"
                        size="lg"
                        w="full"
                        onClick={startCamera}
                        leftIcon={<MdCamera />}
                      >
                        Start Camera
                      </Button>
                    ) : (
                      <>
                        <Button
                          colorScheme="green"
                          size="lg"
                          flex="1"
                          onClick={handleScan}
                          isLoading={scanning}
                          loadingText="Analyzing..."
                          isDisabled={!cameraReady}
                        >
                          Scan Mood
                        </Button>
                        <Button
                          colorScheme="red"
                          size="lg"
                          onClick={stopCamera}
                        >
                          Stop
                        </Button>
                      </>
                    )}
                  </HStack>

                  {scanning && (
                    <HStack>
                      <Spinner size="sm" color="blue.500" />
                      <Text fontSize="sm" color="gray.600">
                        AI is analyzing your facial expression...
                      </Text>
                    </HStack>
                  )}
                </VStack>
              </CardBody>
            </Card>

            {/* Results Card */}
            {result && (
              <Card flex="1" minW="400px">
                <CardBody>
                  <VStack spacing={6} align="stretch">
                    <Heading size="md">Your Mood Analysis</Heading>

                    <Center>
                      <VStack spacing={2}>
                        <Text fontSize="6xl">{result.emoji}</Text>
                        <Badge
                          colorScheme={getMoodColor(result.mood_label)}
                          fontSize="xl"
                          px={6}
                          py={2}
                          borderRadius="full"
                        >
                          {result.mood_label.toUpperCase()}
                        </Badge>
                        <Text fontSize="sm" color="gray.600">
                          Confidence: {result.mood_score}%
                        </Text>
                      </VStack>
                    </Center>

                    <Divider />

                    <Box>
                      <Heading size="sm" mb={3}>Analysis</Heading>
                      <Text color="gray.700">{result.explanation}</Text>
                    </Box>

                    {result.suggestions && result.suggestions.length > 0 && (
                      <>
                        <Divider />
                        <Box>
                          <Heading size="sm" mb={3}>Suggestions</Heading>
                          <List spacing={2}>
                            {result.suggestions.map((suggestion, idx) => (
                              <ListItem key={idx}>
                                <HStack>
                                  <ListIcon as={MdCheckCircle} color="green.500" />
                                  <Text>{suggestion}</Text>
                                </HStack>
                              </ListItem>
                            ))}
                          </List>
                        </Box>
                      </>
                    )}

                    <Button
                      colorScheme="blue"
                      variant="outline"
                      leftIcon={<MdRefresh />}
                      onClick={handleScan}
                      isLoading={scanning}
                    >
                      Scan Again
                    </Button>
                  </VStack>
                </CardBody>
              </Card>
            )}
          </HStack>
        </VStack>
      </Container>
    </DashboardLayout>
  );
}