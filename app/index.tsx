import { Loading } from '../src/components/ui';

// The layout redirects from here: signed-in users go to /profile and
// everyone else to /sign-in, so this screen only shows briefly.
export default function Index() {
  return <Loading />;
}
