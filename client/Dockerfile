# ----- STAGE 1: Dependencies -----
# Sử dụng một image Node.js đầy đủ để cài đặt dependencies
FROM node:18-alpine AS deps

# Thiết lập thư mục làm việc
WORKDIR /app

# Sao chép package.json và lock file
COPY package.json package-lock.json* ./

# Cài đặt toàn bộ dependencies
RUN npm install

# ----- STAGE 2: Builder -----
# Bắt đầu lại từ image deps, chứa node_modules
FROM node:18-alpine AS builder

WORKDIR /app

# Sao chép node_modules từ stage trước
COPY --from=deps /app/node_modules ./node_modules

# Sao chép toàn bộ mã nguồn của project
COPY . .


# Build ứng dụng Next.js cho production
# Lệnh này sẽ tạo ra một thư mục .next đã được tối ưu

# Khai báo các biến môi trường mà chúng ta muốn truyền vào lúc build
ARG NEXTAUTH_SECRET
ARG NEXTAUTH_URL

RUN npm run build

# ----- STAGE 3: Runner (Production Image) -----
# Bắt đầu từ một image Node.js alpine sạch và nhẹ
FROM node:18-alpine AS runner

WORKDIR /app

# Thiết lập môi trường là production
ENV NODE_ENV=production

# Tự động tạo một user không phải root để tăng cường bảo mật
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Sao chép thư mục build (.next), public, và các file cần thiết từ stage builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Chuyển sang user đã tạo
USER nextjs

# Mở cổng 3000
EXPOSE 3000

# Lệnh để khởi chạy ứng dụng Next.js đã được build
CMD ["npm", "start"]