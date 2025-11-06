'use client';

import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Input,
  Button,
  Card,
  CardBody,
  Text,
  Avatar,
  useToast,
} from '@chakra-ui/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useState, useRef, useEffect } from 'react';
import { MdSend } from 'react-icons/md';
import { sendChatMessage, ChatResponse } from '@/lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI health assistant. I can help you understand your medical reports and provide general health guidance. How can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      const response = await sendChatMessage({
        message: input,
        user_id: 'demo-user',
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      console.error('Chat error:', error);
      toast({
        title: 'Failed to send message',
        description: error.message || 'Please try again',
        status: 'error',
        duration: 3000,
      });

      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <DashboardLayout>
      <Container maxW="container.xl" py={8} h="calc(100vh - 100px)">
        <VStack spacing={4} h="full">
          {/* Header */}
          <Box w="full">
            <Heading size="lg" mb={2}>AI Health Assistant</Heading>
            <Text color="gray.600">
              Ask questions about your health reports and get personalized guidance
            </Text>
          </Box>

          {/* Chat Messages */}
          <Card flex="1" w="full" overflow="hidden">
            <CardBody p={0} h="full">
              <Box
                h="full"
                overflowY="auto"
                p={6}
                css={{
                  '&::-webkit-scrollbar': {
                    width: '8px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '4px',
                  },
                }}
              >
                <VStack spacing={4} align="stretch">
                  {messages.map((message) => (
                    <HStack
                      key={message.id}
                      align="flex-start"
                      justify={message.role === 'user' ? 'flex-end' : 'flex-start'}
                    >
                      {message.role === 'assistant' && (
                        <Avatar size="sm" name="AI" bg="blue.500" />
                      )}
                      <Box
                        maxW="70%"
                        bg={message.role === 'user' ? 'blue.500' : 'gray.100'}
                        color={message.role === 'user' ? 'white' : 'black'}
                        px={4}
                        py={3}
                        borderRadius="lg"
                      >
                        <Text whiteSpace="pre-wrap">{message.content}</Text>
                        <Text
                          fontSize="xs"
                          mt={1}
                          opacity={0.7}
                        >
                          {message.timestamp.toLocaleTimeString()}
                        </Text>
                      </Box>
                      {message.role === 'user' && (
                        <Avatar size="sm" name="You" bg="green.500" />
                      )}
                    </HStack>
                  ))}
                  {sending && (
                    <HStack align="flex-start">
                      <Avatar size="sm" name="AI" bg="blue.500" />
                      <Box bg="gray.100" px={4} py={3} borderRadius="lg">
                        <Text>Typing...</Text>
                      </Box>
                    </HStack>
                  )}
                  <div ref={messagesEndRef} />
                </VStack>
              </Box>
            </CardBody>
          </Card>

          {/* Input */}
          <HStack w="full">
            <Input
              placeholder="Ask me anything about your health..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              size="lg"
              disabled={sending}
            />
            <Button
              colorScheme="blue"
              size="lg"
              onClick={handleSend}
              isLoading={sending}
              leftIcon={<MdSend />}
            >
              Send
            </Button>
          </HStack>
        </VStack>
      </Container>
    </DashboardLayout>
  );
}