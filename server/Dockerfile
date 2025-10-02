# ----- STAGE 1: Build Dependencies -----
# Sử dụng một image Node.js đầy đủ để build, có thể chứa các công cụ cần thiết
FROM node:18-alpine AS builder

# Thiết lập thư mục làm việc bên trong container
WORKDIR /app

# Sao chép file package.json và package-lock.json (hoặc yarn.lock)
# Việc này tận dụng cache của Docker. Nếu các file này không thay đổi,
# Docker sẽ không chạy lại bước `npm install` tốn thời gian.
COPY package*.json ./

# Cài đặt toàn bộ các dependencies, bao gồm cả devDependencies
RUN npm install

# ----- STAGE 2: Production Image -----
# Bắt đầu lại từ một image Node.js alpine sạch và nhẹ cho môi trường chạy thật
FROM node:18-alpine

# Thiết lập thư mục làm việc
WORKDIR /app

# Sao chép các thư viện đã được cài đặt từ stage 'builder'
# Chỉ sao chép node_modules của production để image nhẹ hơn
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

# Sao chép toàn bộ mã nguồn của ứng dụng
# File .dockerignore sẽ giúp loại bỏ các file/thư mục không cần thiết
COPY . .

# Mở cổng 5000 để cho phép kết nối từ bên ngoài vào container
EXPOSE 5000

# Lệnh mặc định để khởi chạy server khi container bắt đầu
# Sử dụng ["node", "server.js"] tốt hơn là "npm start" trong Docker
CMD [ "node", "server.js" ]