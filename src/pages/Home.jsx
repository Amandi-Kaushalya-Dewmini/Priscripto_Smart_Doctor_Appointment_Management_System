import React from 'react'
import Banner from '../components/Banner' 
import TopDoctors from '../components/TopDoctors'
import SpecialityMenu from '../components/SpecialityMenu'
import Bottom_Banner from '../components/Bottom_Banner'

const Home = () => {
  return (
    <div>
      <Banner />

      <SpecialityMenu />


      <TopDoctors />
      
      <Bottom_Banner />
      
    </div>
  )
}

export default Home