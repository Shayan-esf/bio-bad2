import React from 'react'
import { useInAppCardsData } from './inapp-cards/useInAppCardsData.jsx'
import InAppCardsHeader from './inapp-cards/InAppCardsHeader.jsx'
import InAppCardsFilterBar from './inapp-cards/InAppCardsFilterBar.jsx'
import InAppCardsSections from './inapp-cards/InAppCardsSections.jsx'

export default function AdminInAppCardsTab() {
  const {
    loading,
    seeding,
    selectedPage,
    setSelectedPage,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    handleSeedDefaults,
    toggleStatus,
    deleteCard,
    openFormModal,
    inAppArticles,
    getFilteredPageArticles,
    totalCards,
    totalPublished,
    pagesToRender,
  } = useInAppCardsData()

  return (
    <div className="space-y-5 text-start pb-10">
      {/* 1. Top Atmospheric Banner & Actions */}
      <InAppCardsHeader
        seeding={seeding}
        handleSeedDefaults={handleSeedDefaults}
        openFormModal={openFormModal}
        selectedPage={selectedPage}
        setSelectedPage={setSelectedPage}
        pagesToRender={pagesToRender}
        totalCards={totalCards}
        inAppArticles={inAppArticles}
      />

      {/* 3. Global Filters Bar (Search & Status) */}
      <InAppCardsFilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        totalCards={totalCards}
        totalPublished={totalPublished}
      />

      {/* 4. Page-Grouped Content Sections */}
      <InAppCardsSections
        loading={loading}
        pagesToRender={pagesToRender}
        getFilteredPageArticles={getFilteredPageArticles}
        openFormModal={openFormModal}
        toggleStatus={toggleStatus}
        deleteCard={deleteCard}
      />
    </div>
  )
}

/** Form Sheet Modal specifically optimized for In-App Educational Cards */