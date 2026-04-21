import { getSupabaseClient } from '@/storage/database/supabase-client';

// 用户类型
export interface User {
  id: number;
  username: string;
  password: string;
  created_at: string;
}

// 用户公开信息（不含密码）
export interface UserPublic {
  id: number;
  username: string;
  created_at: string;
}

/**
 * 根据用户名获取用户
 */
export async function getUserByUsername(username: string): Promise<User | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (error) throw new Error(`查询用户失败: ${error.message}`);
  return data as User | null;
}

/**
 * 根据用户ID获取用户
 */
export async function getUserById(id: number): Promise<UserPublic | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('users')
    .select('id, username, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(`查询用户失败: ${error.message}`);
  return data as UserPublic | null;
}

/**
 * 创建用户
 */
export async function createUser(username: string, hashedPassword: string): Promise<UserPublic> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('users')
    .insert({
      username,
      password: hashedPassword,
    })
    .select('id, username, created_at')
    .single();

  if (error) throw new Error(`创建用户失败: ${error.message}`);
  return data as UserPublic;
}
