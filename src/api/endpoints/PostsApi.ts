import { z } from 'zod';

import { ApiClient } from '../ApiClient';
import { ApiResponse } from '../ApiResponse';
import { RequestSpecFactory } from '../utils/RequestSpecFactory';
import {
  CreatePostRequest,
  Post,
  UpdatePostRequest
} from '../types/Post';

const createPostSchema = z.object({
  title: z.string().min(1, 'Post title is required'),
  body: z.string().min(1, 'Post body is required'),
  userId: z.number().int().positive()
});

const updatePostSchema = createPostSchema.extend({
  id: z.number().int().positive()
});

export class PostsApi {
  constructor(private readonly client: ApiClient) {}

  async getAll(): Promise<ApiResponse<Post[]>> {
    return this.client.request<Post[]>(
      RequestSpecFactory.get('/posts')
    );
  }

  async getById(id: number): Promise<ApiResponse<Post>> {
    return this.client.request<Post>(
      RequestSpecFactory.get(`/posts/${id}`)
    );
  }

  async getByUserId(userId: number): Promise<ApiResponse<Post[]>> {
    return this.client.request<Post[]>(
      RequestSpecFactory.get('/posts', { userId })
    );
  }

  async create(
    payload: CreatePostRequest
  ): Promise<ApiResponse<Post>> {
    const validatedPayload = createPostSchema.parse(payload);

    return this.client.request<Post>(
      RequestSpecFactory.post('/posts', validatedPayload)
    );
  }

  async update(
    id: number,
    payload: UpdatePostRequest
  ): Promise<ApiResponse<Post>> {
    const validatedPayload = updatePostSchema.parse({
      ...payload,
      id
    });

    return this.client.request<Post>(
      RequestSpecFactory.put(`/posts/${id}`, validatedPayload)
    );
  }

  async patch(
    id: number,
    payload: Partial<CreatePostRequest>
  ): Promise<ApiResponse<Post>> {
    return this.client.request<Post>(
      RequestSpecFactory.patch(`/posts/${id}`, payload)
    );
  }

  async delete(id: number): Promise<ApiResponse<unknown>> {
    return this.client.request(
      RequestSpecFactory.delete(`/posts/${id}`)
    );
  }
}