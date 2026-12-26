import { createContext, useContext, useEffect, useState } from 'react';
import { SALES_REP } from '../data/salesRep';
import { getSalesperson } from '../services/productService';

const SalesRepContext = createContext(SALES_REP);

export function SalesRepProvider({ children }) {
  const [salesRep, setSalesRep] = useState(SALES_REP);

  useEffect(() => {
    let active = true;
    getSalesperson().then((profile) => {
      if (active && profile) {
        setSalesRep(profile);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SalesRepContext.Provider value={salesRep}>
      {children}
    </SalesRepContext.Provider>
  );
}

export function useSalesRep() {
  return useContext(SalesRepContext);
}
