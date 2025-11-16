import { Injectable, OnModuleInit } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { getMessaging } from 'firebase-admin/messaging';
// import { join } from 'path'; // Không cần thiết khi dùng chuỗi JSON

@Injectable()
export class FirebaseService implements OnModuleInit {
    onModuleInit() {
        // 1. Lấy chuỗi JSON Service Account từ biến môi trường
        const serviceAccountKeyJson = process.env.FIREBASE_CREDENTIALS_JSON;
        
        if (!serviceAccountKeyJson) {
            // Kiểm tra và bắt lỗi nếu biến chưa được thiết lập trên Render
            throw new Error('❌ FIREBASE_CREDENTIALS_JSON environment variable not found.');
        }

        // 2. Chuyển chuỗi JSON sang đối tượng JavaScript
        let serviceAccount: admin.ServiceAccount;
        try {
            serviceAccount = JSON.parse(serviceAccountKeyJson);
        } catch (error) {
            console.error('❌ Error parsing FIREBASE_CREDENTIALS_JSON:', error);
            throw new Error('Invalid JSON format in FIREBASE_CREDENTIALS_JSON environment variable.');
        }

        // Khởi tạo Firebase app nếu chưa có
        if (!admin.apps.length) {
            admin.initializeApp({
                // Truyền vào đối tượng ServiceAccount đã được parse
                credential: admin.credential.cert(serviceAccount),
            });
            console.log('✅ Firebase Admin initialized');
        }
    }

    /**
     * Gửi notification đến 1 thiết bị
     */
    async sendNotification(token: string, title: string, body: string, data?: Record<string, string>) {
        const message = {
            notification: { title, body },
            token,
            data,
        };

        try {
            const response = await getMessaging().send(message);
            console.log('✅ Notification sent:', response);
            return response;
        } catch (error) {
            console.error('❌ Error sending notification:', error);
            throw error;
        }
    }
}