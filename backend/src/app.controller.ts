import { Controller, Post, Body, UseGuards, Headers, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { FirebaseAuthGuard } from './auth/firebase-auth.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return 'SQAIA Backend is running!';
  }

  @Post('query')
  @UseGuards(FirebaseAuthGuard)
  async handleQuery(
    @Body() body: { query: string },
    @Headers('authorization') auth: string,
  ): Promise<{ response: string; ticker?: string }> {
    try {
      console.log('Query received:', body.query);
      console.log('Auth header present:', !!auth);
      
      // Process the query with AI and return response
      const result = await this.appService.processQuery(body.query);
      
      console.log('Query result:', result);
      
      return {
        response: result.response,
        ticker: result.ticker,
      };
    } catch (error) {
      console.error('Query handler error:', error);
      return {
        response: 'Sorry, I encountered an error processing your request. Please try again.'
      };
    }
  }
}