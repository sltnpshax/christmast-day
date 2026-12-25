import ChristmasApp from '@/components/ChristmasApp';
import PinGate from '@/components/PinGate';

export default function HomePage() {
  return (
    <PinGate>
      <ChristmasApp />
    </PinGate>
  );
}