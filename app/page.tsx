import { ride } from '../content/facts.ts';
import { Arrivals } from '../ui/Arrivals.tsx';
import { Contact } from '../ui/Contact.tsx';
import { Footer } from '../ui/Footer.tsx';
import { Header } from '../ui/Header.tsx';
import { KeyFacts } from '../ui/KeyFacts.tsx';
import { MysticIndia } from '../ui/MysticIndia.tsx';
import { ProblemSolving } from '../ui/ProblemSolving.tsx';
import { Ride } from '../ui/ride/Ride.tsx';
import { Sentinel } from '../ui/Sentinel.tsx';
import { Timeline } from '../ui/Timeline.tsx';
import { TinyScale } from '../ui/TinyScale.tsx';
import { Tools } from '../ui/Tools.tsx';

export default function Page() {
  return (
    <>
      <Ride words={ride} next="#tinyscale">
        <Header />
      </Ride>

      <main>
        <KeyFacts />
        <TinyScale />
        <Sentinel />
        <MysticIndia />
        <Tools />
        <ProblemSolving />
        <Timeline />
        <Contact />
      </main>

      <Footer />
      <Arrivals />
    </>
  );
}
