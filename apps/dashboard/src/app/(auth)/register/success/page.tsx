import { Suspense } from 'react';
import { RegisterSuccessScreen } from '@/screens/RegisterSuccessScreen';

export default function RegisterSuccessPage() {
  return (
    <Suspense>
      <RegisterSuccessScreen />
    </Suspense>
  );
}
