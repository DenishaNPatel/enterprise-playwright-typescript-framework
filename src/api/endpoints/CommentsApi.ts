import { ApiClient } from '../ApiClient';
import { ApiResponse } from '../ApiResponse';
import { RequestSpecFactory } from '../utils/RequestSpecFactory';
import { Comment } from '../types/Comment';

export class CommentsApi {
  constructor(private readonly client: ApiClient) {}

  async getByPostId(postId: number): Promise<ApiResponse<Comment[]>> {
    return this.client.request<Comment[]>(
      RequestSpecFactory.get('/comments', { postId })
    );
  }
}