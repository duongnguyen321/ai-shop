'use client';

import BackHome from '@/components/BackHome';
import Loading from '@/components/Loading';
import { MAIN_URL } from '@/configs/site.config';

export function generateMetadata({ status = 404 }) {
  return {
    title: {
      default: 'Oops, error ' + status,
    },
    description: 'Sorry, this site is not exits',
    openGraph: {
      title: {
        default: 'Oops, error' + status,
      },
      description: 'Sorry, this site is not exits',
    },
    metadataBase: new URL(MAIN_URL as string),
  };
}
const NotFound = ({ status = 404 }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <Loading
        message={status.toString()}
        description={
          status === 404
            ? 'Sorry, this site is not exits'
            : 'Our server is currently experiencing issues. Please try again later.'
        }
      />
      <BackHome isError />
    </div>
  );
};

export default NotFound;
