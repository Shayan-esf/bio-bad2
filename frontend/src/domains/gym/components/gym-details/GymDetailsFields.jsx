import React from 'react'
import PlansSection from './PlansSection.jsx'
import { useGymDetailHandlers } from './fields/useGymDetailHandlers.js'
import NumericFieldsBlock from './fields/NumericFieldsBlock.jsx'
import SessionsBlock from './fields/SessionsBlock.jsx'
import CoachesBlock from './fields/CoachesBlock.jsx'
import PeakHoursBlock from './fields/PeakHoursBlock.jsx'
import AboutBlock from './fields/AboutBlock.jsx'
import AmenitiesBlock from './fields/AmenitiesBlock.jsx'
import ContractServicesBlock from './fields/ContractServicesBlock.jsx'
import PromotionsBlock from './fields/PromotionsBlock.jsx'

export { detailFromGym, detailPayload } from '@domains/membership/lib/gym-detail.js'

export default function GymDetailsFields({ values, onChange }) {
  const {
    patch,
    sessions,
    plans,
    patchPlan,
    addPlan,
    removePlan,
    patchSession,
    toggleDay,
    addSession,
    removeSession,
    currentFeatures,
    toggleAmenity,
    customAmenity,
    setCustomAmenity,
    handleAddCustomAmenity,
    removeCustomAmenity,
    currentContractServices,
    toggleContractService,
    promotions,
    patchPromotion,
    addPromotion,
    removePromotion,
  } = useGymDetailHandlers({ values, onChange })

  return (
    <div className="space-y-3">
      <NumericFieldsBlock values={values} patch={patch} />

      <SessionsBlock
        values={values}
        patch={patch}
        sessions={sessions}
        patchSession={patchSession}
        toggleDay={toggleDay}
        addSession={addSession}
        removeSession={removeSession}
      />

      <CoachesBlock values={values} patch={patch} />

      {/* Peak Hours Heatmap Settings */}
      <PeakHoursBlock values={values} patch={patch} />

      {/* Plans & Tuition Management */}
      <PlansSection plans={plans} patchPlan={patchPlan} removePlan={removePlan} addPlan={addPlan} />
      {/* About & Management Structured Block */}
      <AboutBlock values={values} patch={patch} />

      {/* Predefined & Custom Amenities Checklist */}
      <AmenitiesBlock
        currentFeatures={currentFeatures}
        toggleAmenity={toggleAmenity}
        customAmenity={customAmenity}
        setCustomAmenity={setCustomAmenity}
        handleAddCustomAmenity={handleAddCustomAmenity}
        removeCustomAmenity={removeCustomAmenity}
      />

      {/* Contract-Driven BioPad Services Selector */}
      <ContractServicesBlock
        currentContractServices={currentContractServices}
        toggleContractService={toggleContractService}
      />

      {/* Customizable Promotions & Voucher Perks Builder */}
      <PromotionsBlock
        promotions={promotions}
        patchPromotion={patchPromotion}
        addPromotion={addPromotion}
        removePromotion={removePromotion}
      />
    </div>
  )
}