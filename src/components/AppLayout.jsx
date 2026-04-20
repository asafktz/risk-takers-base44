import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/landing/Navbar';

export default function AppLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}