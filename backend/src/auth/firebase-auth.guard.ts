import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { firebaseConfig } from '../config/firebase.config';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  console.log('Firebase Config Debug:');
  console.log('Project ID:', firebaseConfig.projectId);
  console.log('Client Email:', firebaseConfig.clientEmail);
  console.log('Private Key exists:', !!firebaseConfig.privateKey);
  
  if (!firebaseConfig.projectId || !firebaseConfig.clientEmail || !firebaseConfig.privateKey) {
    throw new Error('Missing Firebase configuration. Check your .env file.');
  }
  
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: firebaseConfig.projectId,
      clientEmail: firebaseConfig.clientEmail,
      privateKey: firebaseConfig.privateKey,
    }),
  });
}

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No valid auth token provided');
    }
    
    const token = authHeader.split(' ')[1];
    
    try {
      // Verify the Firebase ID token
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      // Attach user info to request for later use
      request.user = decodedToken;
      
      return true;
    } catch (error) {
      console.error('Firebase auth error:', error);
      throw new UnauthorizedException('Invalid auth token');
    }
  }
}