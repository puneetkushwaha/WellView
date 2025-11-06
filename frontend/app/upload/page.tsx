'use client';

import {
  Box,
  Container,
  Heading,
  Text,
  Button,
  VStack,
  Card,
  CardBody,
  useToast,
  Progress,
  List,
  ListItem,
  ListIcon,
  Badge,
  HStack,
  Divider,
} from '@chakra-ui/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useState } from 'react';
import { MdUpload, MdCheckCircle, MdWarning, MdInfo } from 'react-icons/md';
import { uploadReport, getReport, ReportAnalysis } from '@/lib/api';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<ReportAnalysis | null>(null);
  const toast = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setReport(null); // Clear previous report
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: 'No file selected',
        description: 'Please select a file to upload',
        status: 'warning',
        duration: 3000,
      });
      return;
    }

    try {
      setUploading(true);
      toast({
        title: 'Uploading...',
        description: 'Uploading your report to AI analyzer',
        status: 'info',
        duration: 2000,
      });

      // Upload file
      const uploadResponse = await uploadReport(file);
      
      toast({
        title: 'Upload successful!',
        description: uploadResponse.message,
        status: 'success',
        duration: 2000,
      });

      // Fetch analysis
      setAnalyzing(true);
      const analysis = await getReport(uploadResponse.id);
      setReport(analysis);

      toast({
        title: 'Analysis complete!',
        description: 'Your report has been analyzed',
        status: 'success',
        duration: 3000,
      });

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload report',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const getFlagColor = (flag: string) => {
    switch (flag) {
      case 'low':
        return 'blue';
      case 'high':
        return 'red';
      default:
        return 'green';
    }
  };

  const getFlagIcon = (flag: string) => {
    switch (flag) {
      case 'low':
      case 'high':
        return MdWarning;
      default:
        return MdCheckCircle;
    }
  };

  return (
    <DashboardLayout>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8} align="stretch">
          {/* Header */}
          <Box>
            <Heading size="lg" mb={2}>Upload Medical Report</Heading>
            <Text color="gray.600">
              Upload your lab reports (blood tests, X-rays, etc.) for AI-powered analysis
            </Text>
          </Box>

          {/* Upload Card */}
          <Card>
            <CardBody>
              <VStack spacing={6}>
                <Box
                  w="100%"
                  p={10}
                  border="2px dashed"
                  borderColor="blue.300"
                  borderRadius="lg"
                  bg="blue.50"
                  textAlign="center"
                  cursor="pointer"
                  _hover={{ bg: 'blue.100' }}
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <MdUpload size={48} color="#3182CE" style={{ margin: '0 auto' }} />
                  <Text mt={4} fontWeight="bold">
                    {file ? file.name : 'Click to upload or drag and drop'}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Supports: JPG, PNG (Max 10MB)
                  </Text>
                  <input
                    id="file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </Box>

                <Button
                  colorScheme="blue"
                  size="lg"
                  w="full"
                  onClick={handleUpload}
                  isLoading={uploading || analyzing}
                  loadingText={uploading ? 'Uploading...' : 'Analyzing...'}
                  isDisabled={!file}
                >
                  Upload & Analyze
                </Button>

                {(uploading || analyzing) && (
                  <Box w="full">
                    <Progress size="sm" isIndeterminate colorScheme="blue" />
                    <Text mt={2} fontSize="sm" textAlign="center" color="gray.600">
                      {uploading ? 'Uploading report...' : 'AI is analyzing your report...'}
                    </Text>
                  </Box>
                )}
              </VStack>
            </CardBody>
          </Card>

          {/* Analysis Results */}
          {report && (
            <Card>
              <CardBody>
                <VStack spacing={6} align="stretch">
                  <Box>
                    <HStack justify="space-between" mb={4}>
                      <Heading size="md">Analysis Results</Heading>
                      <Badge colorScheme="green" fontSize="md" px={3} py={1}>
                        {report.type}
                      </Badge>
                    </HStack>
                    <Text fontSize="sm" color="gray.600">
                      Test Date: {report.date}
                    </Text>
                  </Box>

                  <Divider />

                  {/* Summary */}
                  <Box>
                    <Heading size="sm" mb={2}>Summary</Heading>
                    <Text>{report.summary}</Text>
                  </Box>

                  <Divider />

                  {/* Test Values */}
                  <Box>
                    <Heading size="sm" mb={4}>Test Values</Heading>
                    {report.values.length > 0 ? (
                      <List spacing={3}>
                        {report.values.map((value, idx) => (
                          <ListItem key={idx}>
                            <HStack justify="space-between">
                              <HStack>
                                <ListIcon
                                  as={getFlagIcon(value.flag)}
                                  color={`${getFlagColor(value.flag)}.500`}
                                />
                                <Text fontWeight="bold">{value.name}</Text>
                              </HStack>
                              <HStack>
                                <Text>
                                  {value.value} {value.unit}
                                </Text>
                                <Badge colorScheme={getFlagColor(value.flag)}>
                                  {value.flag.toUpperCase()}
                                </Badge>
                                <Text fontSize="sm" color="gray.600">
                                  (Normal: {value.range})
                                </Text>
                              </HStack>
                            </HStack>
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Text color="gray.600">No test values extracted</Text>
                    )}
                  </Box>

                  <Divider />

                  {/* Recommendations */}
                  <Box>
                    <Heading size="sm" mb={4}>Recommendations</Heading>
                    <List spacing={2}>
                      {report.recommendations.map((rec, idx) => (
                        <ListItem key={idx}>
                          <HStack>
                            <ListIcon as={MdInfo} color="blue.500" />
                            <Text>{rec}</Text>
                          </HStack>
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </VStack>
              </CardBody>
            </Card>
          )}
        </VStack>
      </Container>
    </DashboardLayout>
  );
}