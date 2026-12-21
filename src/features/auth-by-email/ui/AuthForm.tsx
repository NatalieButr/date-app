'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';

import { SignInCard } from './SignInCard';
import { SignUpCard } from './SignUpCard';

export function AuthForm() {
  return (
    <Tabs defaultValue="login" className="w-full max-w-sm">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Sign in</TabsTrigger>
        <TabsTrigger value="register">Sign up</TabsTrigger>
      </TabsList>
      <TabsContent value="login">
        <SignInCard />
      </TabsContent>
      <TabsContent value="register">
        <SignUpCard />
      </TabsContent>
    </Tabs>
  );
}
