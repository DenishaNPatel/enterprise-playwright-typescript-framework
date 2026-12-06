import { ApiClient } from '../ApiClient';
import { ApiResponse } from '../ApiResponse';
import { RequestSpecFactory } from '../utils/RequestSpecFactory';
import { User } from '../types/User';

export class UsersApi {
  constructor(private readonly client: ApiClient) {}

  async getAll(): Promise<ApiResponse<User[]>> {
    return this.client.request<User[]>(
      RequestSpecFactory.get('/users')
    );
  }

  async getById(id: number): Promise<ApiResponse<User>> {
    return this.client.request<User>(
      RequestSpecFactory.get(`/users/${id}`)
    );
  }
}