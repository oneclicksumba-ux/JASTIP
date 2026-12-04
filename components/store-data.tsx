'use client'

import { createContext, useContext, useState } from 'react'
import { Coupon, initialCoupons, initialLocations, initialNotices, initialProducts, Location, Notice, Product } from './store-types'

type StoreData = {
  products: Product[]; setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  locations: Location[]; setLocations: React.Dispatch<React.SetStateAction<Location[]>>
  notices: Notice[]; setNotices: React.Dispatch<React.SetStateAction<Notice[]>>
  coupons: Coupon[]; setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>
}
const StoreDataContext = createContext<StoreData | null>(null)

export function StoreDataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState(initialProducts)
  const [locations, setLocations] = useState(initialLocations)
  const [notices, setNotices] = useState(initialNotices)
  const [coupons, setCoupons] = useState(initialCoupons)
  return <StoreDataContext.Provider value={{ products, setProducts, locations, setLocations, notices, setNotices, coupons, setCoupons }}>{children}</StoreDataContext.Provider>
}

export function useStoreData() {
  const context = useContext(StoreDataContext)
  if (!context) throw new Error('useStoreData must be used inside StoreDataProvider')
  return context
}
