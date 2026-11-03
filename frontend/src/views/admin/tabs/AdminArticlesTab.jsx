import React from 'react'
import { useArticlesDirectory } from './articles/useArticlesDirectory.jsx'
import { useArticlesFilters } from './articles/useArticlesFilters.js'
import ArticlesHeaderBanner from './articles/ArticlesHeaderBanner.jsx'
import ArticlesViewModeSwitcher from './articles/ArticlesViewModeSwitcher.jsx'
import ArticlesInAppFilterStrip from './articles/ArticlesInAppFilterStrip.jsx'
import ArticlesFilterBar from './articles/ArticlesFilterBar.jsx'
import ArticlesContentGrid from './articles/ArticlesContentGrid.jsx'

export { INAPP_PAGES, CATEGORY_MAP } from '@data/admin/articles-meta.js'

export default function AdminArticlesTab() {
  const {
    articles,
    loading,
    seeding,
    handleSeedDefaults,
    toggleStatus,
    deleteArticle,
    openFormModal,
  } = useArticlesDirectory()

  const {
    viewMode,
    setViewMode,
    categoryFilter,
    setCategoryFilter,
    inAppPageFilter,
    setInAppPageFilter,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    totalViews,
    cmsCount,
    inAppCount,
    filteredArticles,
  } = useArticlesFilters(articles)

  return (
    <div className="space-y-5 text-start pb-10">
      {/* 1. Header Banner & Global KPI Summary */}
      <ArticlesHeaderBanner
        articles={articles}
        cmsCount={cmsCount}
        inAppCount={inAppCount}
        totalViews={totalViews}
        viewMode={viewMode}
        inAppPageFilter={inAppPageFilter}
        openFormModal={openFormModal}
      />

      {/* 2. Main View Mode Switcher (Sub-Tabs) */}
      <ArticlesViewModeSwitcher
        viewMode={viewMode}
        setViewMode={setViewMode}
        cmsCount={cmsCount}
        inAppCount={inAppCount}
        articles={articles}
      />

      {/* 3. In-App Specific Destination Filter Strip (When on in_app view) */}
      {viewMode === 'in_app' && (
        <ArticlesInAppFilterStrip
          inAppPageFilter={inAppPageFilter}
          setInAppPageFilter={setInAppPageFilter}
          handleSeedDefaults={handleSeedDefaults}
          seeding={seeding}
          openFormModal={openFormModal}
        />
      )}

      {/* 4. Search and Filters Bar */}
      <ArticlesFilterBar
        viewMode={viewMode}
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      {/* 5. Articles & Cards Grid */}
      <ArticlesContentGrid
        loading={loading}
        filteredArticles={filteredArticles}
        viewMode={viewMode}
        inAppPageFilter={inAppPageFilter}
        openFormModal={openFormModal}
        toggleStatus={toggleStatus}
        deleteArticle={deleteArticle}
      />
    </div>
  )
}

/** Form Sheet Modal for Creating or Editing Articles and Educational In-App Cards */