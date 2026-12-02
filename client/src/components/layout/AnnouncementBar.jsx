import { useEffect, useState } from 'react';
import { Truck } from 'lucide-react';
import { getStoreConfigApi } from '../../api/productApi';

const DEFAULT_ANNOUNCEMENT =
  'Free shipping on orders above Rs. 5,000 across Pakistan | Cash on Delivery Available';

const AnnouncementBar = () => {
  const [message, setMessage] = useState(DEFAULT_ANNOUNCEMENT);

  useEffect(() => {
    let mounted = true;
    getStoreConfigApi()
      .then((res) => {
        if (mounted && res?.data?.announcementMessage) {
          setMessage(res.data.announcementMessage);
        }
      })
      .catch(() => {
        // Retain default fallback message if config fetch fails
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="announcement-bar">
      <div className="container announcement-bar__inner">
        <Truck size={15} aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  );
};

export default AnnouncementBar;
