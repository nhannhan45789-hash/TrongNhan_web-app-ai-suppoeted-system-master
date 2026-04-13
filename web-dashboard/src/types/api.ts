// API Types
export enum UserRole {
  Admin = 'Admin',
  Staff = 'Staff',
}

export enum IssueType {
  Technical = 'Technical',
  Billing = 'Billing',
  Support = 'Support',
  Complaint = 'Complaint',
  Other = 'Other',
}

export enum ConversationStatus {
  Open = 'Open',
  InProgress = 'InProgress',
  Resolved = 'Resolved',
  Closed = 'Closed',
}

export enum SenderType {
  Customer = 'Customer',
  Staff = 'Staff',
}

export interface User {
  id: number;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: number;
  fullName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: number;
  conversationId: number;
  content: string;
  senderType: SenderType;
  senderId: number;
  createdAt: string;
}

export interface Conversation {
  id: number;
  customerId: number;
  customer?: Customer;
  staffId?: number;
  staff?: User;
  issueType: IssueType;
  status: ConversationStatus;
  summary?: string;
  messages?: Message[];
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterCustomerRequest {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address?: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user?: User;
  customer?: Customer;
}

export interface FilterConversationDto {
  startDate?: string;
  endDate?: string;
  issueType?: IssueType;
  status?: ConversationStatus;
  staffId?: number;
  customerId?: number;
}

export interface FilterCustomerDto {
  fullName?: string;
  email?: string;
  phone?: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: UserRole;
}

export interface CreateCustomerDto {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address?: string;
  password: string;
}

export interface UpdateCustomerDto {
  fullName?: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
  address?: string;
  password?: string;
}

export interface CreateConversationDto {
  customerId: number;
  staffId?: number;
  issueType: IssueType;
  summary?: string;
}

export interface UpdateConversationDto {
  customerId?: number;
  staffId?: number;
  issueType?: IssueType;
  status?: ConversationStatus;
  summary?: string;
}

export interface CreateMessageDto {
  conversationId: number;
  content: string;
  senderType: SenderType;
  senderId: number;
}

export interface UploadAudioResponse {
  messages: Message[];
  transcription: string;
  speakerSegments: SpeakerSegment[];
  totalMessages: number;
}

export interface SpeakerSegment {
  speakerTag: string;
  text: string;
  startTime: number;
  endTime: number;
  identifiedAs?: {
    senderType: SenderType;
    senderId: number;
    confidence: number;
  };
}

export interface UploadAudioDto {
  conversationId: number;
  senderType: SenderType;
  senderId: number;
  languageCode?: string;
}

