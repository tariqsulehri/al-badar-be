import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import PptxGenJS from "pptxgenjs";
import { AddIcon, DownloadIcon, PlanIcon } from "../../components/icons";
import PageHeader from "../../components/common/PageHeader";
import SearchBar from "../../components/searchBar/search.bar.component";
import { getAllSlides, getSlidesBySearch } from "../../services/apis/slideService";
import { getAllCitiesForSelection } from "../../services/apis/config/cityService";
import { getAllAreasForSelection } from "../../services/apis/config/areaService";
import { getAllSubAreasForSelection } from "../../services/apis/config/subAreaService";
import { getAllSuppliersForSelection } from "../../services/apis/partyService";
import SlidesDataTable from "../../features/slides/components/table/slides.mui.datatable";
import { showToastNotification } from "../../helpers/notificationsHepler";
import { addSlide, clearSlides } from "../../features/slides/slice/slidesForPptxSlice";
import { setDraftSlides } from "../customerPlan/slice/customerPlanSlice";
import pptxHelper, { getPptxPriceSuffix } from "./components/helpers/pptxHelper";
import PptxExportDialog from "./components/PptxExportDialog";
import { category } from "../../constant/data";

const emptyFilters = {
  city: "",
  area: "",
  subArea: "",
  supplier: "",
  category: "",
};

const SlideList = () => {
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const selectedSlides = useSelector((state) => state.slidesForPptx.slidesForPptx);
  const selectedCount  = selectedSlides.length;

  const [slides,      setSlides]      = useState([]);
  const [totalRows,   setTotalRows]   = useState(0);
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchBy,    setSearchBy]    = useState("code");
  const [searchText,  setSearchText]  = useState("");
  const [filters,     setFilters]     = useState(emptyFilters);
  const [sortBy,      setSortBy]      = useState("code");
  const [sortOrder,   setSortOrder]   = useState("asc");
  const [filterOptions, setFilterOptions] = useState({
    cities: [],
    areas: [],
    subAreas: [],
    suppliers: [],
    categories: category,
  });
  const [loading,     setLoading]     = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [pptxDialogMode, setPptxDialogMode] = useState(null); // "queue" | "search" | null

  const activeFilterCount = Object.values(filters).filter(Boolean).length;
  const activeSearchLabel = [
    searchText ? `matching ${searchBy} "${searchText}"` : "",
    activeFilterCount ? `${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const fetchSlides = async (
    nextPage        = page,
    nextRowsPerPage = rowsPerPage,
    nextSearchBy    = searchBy,
    nextSearchText  = searchText,
    nextFilters     = filters,
    nextSortBy      = sortBy,
    nextSortOrder   = sortOrder,
  ) => {
    setLoading(true);
    try {
      const response = await getAllSlides(
        nextRowsPerPage,
        nextPage + 1,
        nextSearchBy,
        nextSearchText,
        nextFilters,
        nextSortBy,
        nextSortOrder
      );
      setSlides(response?.data || []);
      setTotalRows(response?.totalRecords || 0);
    } catch {
      showToastNotification("error", "Failed to fetch slides");
      setSlides([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refetch only on paging; search/sort calls fetchSlides itself
  }, [page, rowsPerPage]);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const [cities, areas, subAreas, suppliers] = await Promise.all([
          getAllCitiesForSelection(),
          getAllAreasForSelection(),
          getAllSubAreasForSelection(),
          getAllSuppliersForSelection(),
        ]);

        setFilterOptions({
          cities,
          areas,
          subAreas,
          suppliers,
          categories: category,
        });
      } catch {
        showToastNotification("error", "Failed to load advanced filter options");
      }
    };

    fetchFilterOptions();
  }, []);

  const handleSearch = (nextSearchBy, nextSearchText, nextFilters = filters) => {
    setSearchBy(nextSearchBy);
    setSearchText(nextSearchText);
    setFilters(nextFilters);
    // On another page, resetting to page 0 triggers the page effect (which sees the
    // new search state); only fetch directly when already on page 0, to avoid a double request.
    if (page === 0) fetchSlides(0, rowsPerPage, nextSearchBy, nextSearchText, nextFilters, sortBy, sortOrder);
    else setPage(0);
  };

  const handleSortChange = (nextSortBy, nextSortOrder) => {
    setSortBy(nextSortBy);
    setSortOrder(nextSortOrder);
    if (page === 0) fetchSlides(0, rowsPerPage, searchBy, searchText, filters, nextSortBy, nextSortOrder);
    else setPage(0);
  };

  const handleSelectPage = () => {
    dispatch(addSlide(slides.filter(Boolean)));
    showToastNotification("success", `${slides.length} slides on this page selected`);
  };

  const getActiveSearchSlides = async () => {
    const matchedSlides = await getSlidesBySearch(searchBy, searchText, totalRows, filters, sortBy, sortOrder);
    return matchedSlides.filter(Boolean);
  };

  const handleSelectAllMatching = async () => {
    if (!totalRows) {
      showToastNotification("info", "No slides match the current search");
      return;
    }

    setExportLoading(true);
    try {
      const matchedSlides = await getActiveSearchSlides();
      dispatch(addSlide(matchedSlides));
      showToastNotification("success", `${matchedSlides.length} matching slides selected`);
    } catch {
      showToastNotification("error", "Failed to select matching slides");
    } finally {
      setExportLoading(false);
    }
  };

  const handleReset = () => {
    dispatch(clearSlides());
    showToastNotification("success", "Selection cleared");
  };

  const handleOpenQueuePptxDialog = () => {
    if (!selectedCount) {
      showToastNotification("error", "Select slides first");
      return;
    }
    setPptxDialogMode("queue");
  };

  const handleOpenSearchPptxDialog = () => {
    if (!totalRows) {
      showToastNotification("info", "No slides match the current search");
      return;
    }
    setPptxDialogMode("search");
  };

  const handleConfirmPptxExport = async (priceType) => {
    const mode = pptxDialogMode;
    if (!mode) return;

    const suffix = `-${getPptxPriceSuffix(priceType)}`;
    setExportLoading(true);
    try {
      if (mode === "queue") {
        if (!selectedCount) {
          showToastNotification("error", "Select slides first");
          return;
        }
        const pptx = new PptxGenJS();
        await pptxHelper.createPptx(pptx, selectedSlides, { priceType });
        await pptx.writeFile(`slides-export${suffix}.pptx`);
        showToastNotification("success", `PPTX generated for ${selectedCount} slides`);
      } else {
        const matchedSlides = await getActiveSearchSlides();
        if (!matchedSlides.length) {
          showToastNotification("info", "No slides match the current search");
          return;
        }
        const pptx = new PptxGenJS();
        await pptxHelper.createPptx(pptx, matchedSlides, { priceType });
        await pptx.writeFile(`searched-slides-export${suffix}.pptx`);
        showToastNotification("success", `PPTX generated for ${matchedSlides.length} matching slides`);
      }
      setPptxDialogMode(null);
    } catch {
      showToastNotification("error", mode === "search" ? "Failed to create PPTX for search" : "Failed to create PPTX");
    } finally {
      setExportLoading(false);
    }
  };

  const handleMoveToCustomerPlan = () => {
    if (!selectedCount) {
      showToastNotification("warning", "Select slides first to move to Customer Plan");
      return;
    }
    dispatch(setDraftSlides(selectedSlides));
    showToastNotification("success", `Moved ${selectedCount} slide(s) to Customer Plan`);
    navigate("/customer-plans/create");
  };

  return (
    <section className="page-section surface-grid">

      {/* ── Header: title + count, then the PPTX export toolbar ── */}
      <PageHeader
        title="Slides"
        count={loading ? undefined : totalRows || 0}
        noun="slide"
        meta={activeSearchLabel || null}
        actions={
          <button type="button" className="ui-btn ui-btn--primary" onClick={() => navigate("/slides/create")}>
            <AddIcon fontSize="small" /> Create slide
          </button>
        }
      >
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip ${selectedCount ? "chip--brand" : "chip--neutral"}`}>
              PPTX queue <span className="num">{selectedCount}</span>
            </span>
            <button
              type="button"
              className="ui-btn"
              onClick={handleSelectPage}
              disabled={loading || exportLoading || !slides.length}
            >
              Select page
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={handleSelectAllMatching}
              disabled={loading || exportLoading || !totalRows}
            >
              Select all matching <span className="ui-btn__count">{totalRows || 0}</span>
            </button>
            <button
              type="button"
              className="ui-btn"
              onClick={() => navigate("/slides/selected_slides")}
              disabled={!selectedCount}
            >
              View queue
            </button>
            <button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={handleMoveToCustomerPlan}
              disabled={!selectedCount}
              title="Move selected slides to customer media plan"
            >
              <PlanIcon fontSize="small" /> Move to Plan <span className="ui-btn__count">{selectedCount}</span>
            </button>
            {selectedCount > 0 && (
              <button type="button" className="ui-btn ui-btn--ghost" onClick={handleReset}>
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="ui-btn"
              onClick={handleOpenSearchPptxDialog}
              disabled={loading || exportLoading || !totalRows}
              title="Export every slide matching the current search"
            >
              <DownloadIcon fontSize="small" /> Export search <span className="ui-btn__count">{totalRows || 0}</span>
            </button>
            <button
              type="button"
              className="ui-btn ui-btn--primary"
              onClick={handleOpenQueuePptxDialog}
              disabled={exportLoading || !selectedCount}
              title="Export the slides in the PPTX queue"
            >
              <DownloadIcon fontSize="small" />
              {exportLoading ? "Exporting…" : "Export queue"}
              <span className="ui-btn__count">{selectedCount}</span>
            </button>
          </div>
      </PageHeader>

      <PptxExportDialog
        isOpen={Boolean(pptxDialogMode)}
        onClose={() => !exportLoading && setPptxDialogMode(null)}
        onGenerate={handleConfirmPptxExport}
        slideCount={pptxDialogMode === "search" ? totalRows : selectedCount}
        loading={exportLoading}
      />

      <SearchBar
        onSearch={handleSearch}
        filterOptions={filterOptions}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
      />

      <SlidesDataTable
        data={slides}
        totalRows={totalRows}
        page={page}
        rowsPerPage={rowsPerPage}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onPageChange={setPage}
        onRowsPerPageChange={(value) => { setRowsPerPage(value); setPage(0); }}
      />
    </section>
  );
};

export default SlideList;
