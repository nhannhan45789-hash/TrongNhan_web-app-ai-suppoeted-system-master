Kiến trúc gôm 2 phần API và FE 
API viết bằng NestJS 
FE viết bằng NextJS 

Yêu cầu: 
web-dashboard cho hệ thống có 3 tác nhân: 
+ customer 
+ staff và admin 

Chức năng chính: 
+ Admin: quản lý nhân viên, quản lý khách hàng, quản lý conversation (xem danh sách, lọc theo thời gian, loại sự cố, nhân viên, khách hàng)

+ Staff: quản lý conversation (tải audio (qua AI xử lý) sẽ tạo ra coversion detail, xem danh sách, lọc theo thời gian, loại sự cố, khách hàng)

+ Customer: Đăng ký, đăng nhập, xem lịch sử conversation (xem danh sách, lọc theo thời gian, loại sự cố, nhân viên)

Database gồm các bảng: 
users: Lưu thông tin acc của admin và staff 
customers: Lưu thông tin của khách hàng (Họ tên, ngày thàng năm sinh, số điện thoại, email, địa chỉ, mật khẩu...)
conversations: Cuộc hội thoại giữa nhân viên và khách hàng 
messages: Lưu thông tin chi tiết của cuộc hội thoại
