import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from "typeorm";
import { Customer } from "../customer/customer.entity";
import { User } from "../user/user.entity";
import { Message } from "../message/message.entity";
import {
  IssueType,
  ConversationStatus,
} from "../constants/conversation.constant";

@Entity("conversations")
export class Conversation {
  @PrimaryGeneratedColumn("increment", { type: "bigint" })
  id: number;

  @Column({ type: "bigint" })
  @Index("IDX_conversation_customer")
  customerId: number;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: "customerId" })
  customer: Customer;

  @Column({ type: "bigint", nullable: true })
  @Index("IDX_conversation_staff")
  staffId: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "staffId" })
  staff: User | null;

  @Index("IDX_conversation_issue_type")
  @Column({ type: "enum", enum: IssueType })
  issueType: IssueType;

  @Column({
    type: "enum",
    enum: ConversationStatus,
    default: ConversationStatus.Open,
  })
  status: ConversationStatus;

  @Column({ type: "varchar", length: 500, nullable: true })
  summary: string;

  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];

  @CreateDateColumn({ type: "datetime" })
  @Index("IDX_conversation_created_at")
  createdAt: Date;

  @UpdateDateColumn({ type: "datetime" })
  updatedAt: Date;
}
