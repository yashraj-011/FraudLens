import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function Brand({ dark = false }) {
  return (
    <Link to="/" className={`brand ${dark ? 'brand-dark' : ''}`}>
      <span>
        <Icon name="shield" size={22} />
      </span>
      <div>
        <strong>FraudLens</strong>
        <small>Pattern intelligence</small>
      </div>
    </Link>
  );
}

