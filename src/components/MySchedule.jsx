import { useRef, useState } from "react";
import { useStoreState, useStoreActions } from "easy-peasy";
import configData from "../config.json";
import { useMySchedule } from "../useMySchedule";
import ProgramList from "./ProgramList";
import ShowPastItems from "./ShowPastItems";
import ShareLink from "./ShareLink";
import StatusChips from "./StatusChips";
import { LocalTime } from "../utils/LocalTime";
import {
  STATUSES,
  NO_STATUS,
  hasExtraStatuses,
  effectiveStatusId,
} from "../Statuses";

const MySchedule = () => {
  const mySchedule = useMySchedule();
  const program = useStoreState((state) => state.program);
  const statusStore = useStoreState((state) => state.statusStore);
  const [chipStatus, setChipStatus] = useState(null);

  // Every item that has had a status while this page is open, with the last
  // status it had. Items cleared here stay listed (with an empty star) until
  // the user leaves the page, so a mis-tap can be undone in place rather than
  // the item vanishing.
  const seenStatusesRef = useRef(new Map());
  for (const item of mySchedule) {
    seenStatusesRef.current.set(item.id, effectiveStatusId(statusStore, item.id));
  }
  const seenStatuses = seenStatusesRef.current;
  const listed = program.filter((item) => seenStatuses.has(item.id));
  const showPastItems = useStoreState((state) => state.showPastItems);
  const { expandSelected, collapseSelected } = useStoreActions((actions) => ({
    expandSelected: actions.expandSelected,
    collapseSelected: actions.collapseSelected,
  }));
  const noneExpanded = useStoreState((state) => state.noneExpanded);
  const allSelectedExpanded = useStoreState(
    (state) => state.allSelectedExpanded
  );

  const pageHeading = (
    <div className="page-heading">
      <h2>{configData.PROGRAM.MY_SCHEDULE.TITLE}</h2>
    </div>
  );

  if (listed.length === 0) {
    return (
      <div className="my-schedule">
        {pageHeading}
        <div>{configData.PROGRAM.MY_SCHEDULE.EMPTY.TEXT}</div>
      </div>
    );
  }

  // Only offer chips for statuses the user has actually used; the rest would
  // always show an empty list. Cleared items count under their last status, so
  // they stay under the chip they were cleared from.
  const usedStatusIds = new Set(listed.map((item) => seenStatuses.get(item.id)));
  const usedStatuses = STATUSES.filter((status) =>
    usedStatusIds.has(status.id)
  );
  // The chosen status may no longer be in use, e.g. after clearing its last item.
  const activeChip = usedStatusIds.has(chipStatus) ? chipStatus : null;
  const byStatus =
    activeChip === null
      ? listed
      : listed.filter((item) => seenStatuses.get(item.id) === activeChip);

  const filtered =
    LocalTime.isDuringCon(program) && !showPastItems
      ? LocalTime.filterPastItems(byStatus)
      : byStatus;

  return (
    <div className="my-schedule">
      {pageHeading}
      <div className="introduction">
        {configData.PROGRAM.MY_SCHEDULE.INTRO}
      </div>
      {hasExtraStatuses && (
        <StatusChips
          statuses={usedStatuses}
          value={activeChip}
          onChange={setChipStatus}
        />
      )}
      <div className="result-filters">
        <div className="stack">
          <div className="filter-expand">
            <button disabled={allSelectedExpanded} onClick={expandSelected}>
              {configData.EXPAND?.EXPAND_ALL_LABEL ?? "Expand All"}
            </button>
            <button disabled={noneExpanded} onClick={collapseSelected}>
              {configData.EXPAND?.COLLAPSE_ALL_LABEL ?? "Collapse All"}
            </button>
          </div>
        </div>
        <div className="filter-options">
          <ShowPastItems />
        </div>
      </div>
      <ProgramList program={filtered} />
      <ShareLink
        items={byStatus.filter(
          (item) => effectiveStatusId(statusStore, item.id) !== NO_STATUS
        )}
      />
    </div>
  );
};

export default MySchedule;
