import { Metadata } from 'next';
import { LoginPage } from '@/components/auth/LoginPage';

export const metadata: Metadata = {
  title: 'ចូលប្រើប្រាស់ប្រព័ន្ធ | Login - SRP Water ERP',
  description: 'ចូលប្រើប្រាស់ប្រព័ន្ធគ្រប់គ្រងសហគ្រាសផលិតទឹកបរិសុទ្ធ អេស អរ ភី',
};

export default function LoginRoutePage() {
  return <LoginPage redirectTo="/" />;
}
