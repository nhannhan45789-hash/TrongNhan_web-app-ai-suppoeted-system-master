import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Conversation } from "../conversation/conversation.entity";
import { SenderType } from "../constants/message.constant";

@Entity("messages")
export class Message {
  @PrimaryGeneratedColumn("increment", { type: "bigint" })
  id: number;

  @Column({ type: "bigint" })
  @Index("IDX_message_conversation")
  conversationId: number;

  @ManyToOne(() => Conversation, (conversation) => conversation.messages)
  @JoinColumn({ name: "conversationId" })
  conversation: Conversation;

  @Column({ type: "text" })
  content: string;

  @Index("IDX_message_sender_type")
  @Column({ type: "enum", enum: SenderType })
  senderType: SenderType;

  @Column({ type: "bigint" })
  @Index("IDX_message_sender_id")
  senderId: number;

  @CreateDateColumn({ type: "datetime" })
  @Index("IDX_message_created_at")
  createdAt: Date;
}
