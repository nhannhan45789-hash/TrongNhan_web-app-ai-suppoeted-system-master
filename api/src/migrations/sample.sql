- ============================================
-- Seed Data
-- ============================================

-- Insert Conversations
INSERT INTO conversations (customerId, staffId, issueType, status, summary, createdAt, updatedAt) VALUES
(1, 2, 'Technical', 'Open', 'Vấn đề về kỹ thuật hệ thống', NOW(), NOW()),
(1, NULL, 'Billing', 'Open', 'Câu hỏi về hóa đơn', NOW(), NOW()),
(2, 2, 'Support', 'InProgress', 'Yêu cầu hỗ trợ dịch vụ', NOW(), NOW()),
(2, 3, 'Complaint', 'Resolved', 'Khiếu nại đã được giải quyết', DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 1 DAY)),
(3, 2, 'Technical', 'Closed', 'Sự cố kỹ thuật đã được xử lý', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, NULL, 'Other', 'Open', 'Câu hỏi khác', NOW(), NOW()),
(4, 3, 'Billing', 'InProgress', 'Vấn đề thanh toán', DATE_SUB(NOW(), INTERVAL 1 DAY), NOW()),
(5, 2, 'Support', 'Resolved', 'Hỗ trợ khách hàng', DATE_SUB(NOW(), INTERVAL 3 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Insert Messages
INSERT INTO messages (conversationId, content, senderType, senderId, createdAt) VALUES
-- Conversation 1 (Technical - Open)
(1, 'Xin chào, tôi gặp vấn đề với hệ thống. Không thể đăng nhập được.', 'Customer', 1, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(1, 'Chào bạn, tôi sẽ kiểm tra vấn đề này ngay. Bạn có thể cung cấp thêm thông tin không?', 'Staff', 2, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 'Tôi đã thử reset password nhưng vẫn không được.', 'Customer', 1, DATE_SUB(NOW(), INTERVAL 30 MINUTE)),

-- Conversation 2 (Billing - Open)
(2, 'Tôi muốn hỏi về hóa đơn tháng này.', 'Customer', 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Conversation 3 (Support - InProgress)
(3, 'Tôi cần hỗ trợ về dịch vụ của bạn.', 'Customer', 2, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(3, 'Chào bạn, tôi đang xử lý yêu cầu của bạn.', 'Staff', 2, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(3, 'Cảm ơn bạn, tôi đang chờ phản hồi.', 'Customer', 2, DATE_SUB(NOW(), INTERVAL 1 HOUR)),

-- Conversation 4 (Complaint - Resolved)
(4, 'Tôi muốn khiếu nại về dịch vụ.', 'Customer', 2, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 'Xin lỗi về sự bất tiện. Chúng tôi sẽ xử lý ngay.', 'Staff', 3, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, 'Vấn đề đã được giải quyết. Cảm ơn bạn.', 'Staff', 3, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 'Cảm ơn bạn đã hỗ trợ.', 'Customer', 2, DATE_SUB(NOW(), INTERVAL 1 DAY)),

-- Conversation 5 (Technical - Closed)
(5, 'Hệ thống bị lỗi.', 'Customer', 3, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(5, 'Chúng tôi đã khắc phục sự cố. Bạn thử lại xem.', 'Staff', 2, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 'Đã hoạt động bình thường. Cảm ơn!', 'Customer', 3, DATE_SUB(NOW(), INTERVAL 4 DAY)),

-- Conversation 6 (Other - Open)
(6, 'Tôi có câu hỏi về chính sách.', 'Customer', 3, DATE_SUB(NOW(), INTERVAL 1 HOUR)),

-- Conversation 7 (Billing - InProgress)
(7, 'Tôi muốn hỏi về phương thức thanh toán.', 'Customer', 4, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(7, 'Chúng tôi hỗ trợ nhiều phương thức thanh toán. Bạn muốn biết thêm về phương thức nào?', 'Staff', 3, DATE_SUB(NOW(), INTERVAL 20 HOUR)),
(7, 'Tôi muốn thanh toán qua thẻ tín dụng.', 'Customer', 4, DATE_SUB(NOW(), INTERVAL 18 HOUR)),

-- Conversation 8 (Support - Resolved)
(8, 'Tôi cần hỗ trợ về tài khoản.', 'Customer', 5, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(8, 'Tôi sẽ kiểm tra tài khoản của bạn ngay.', 'Staff', 2, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(8, 'Vấn đề đã được giải quyết. Bạn có thể sử dụng bình thường.', 'Staff', 2, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(8, 'Cảm ơn bạn rất nhiều!', 'Customer', 5, DATE_SUB(NOW(), INTERVAL 2 DAY));
