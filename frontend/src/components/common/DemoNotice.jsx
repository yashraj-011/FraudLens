import React from 'react';
import Icon from './Icon';

export default function DemoNotice() {
  return (
    <div className="demo-notice">
      <Icon name="info" size={17} />
      <span>
        <strong>Demonstration environment.</strong> All incidents and statistics shown are fictional sample data and do not represent national fraud statistics.
      </span>
    </div>
  );
}

