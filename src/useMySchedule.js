import { useMemo } from "react";
import { useStoreState } from "easy-peasy";

/**
 * Programme items that have a status, in programme order.
 *
 * Not an easy-peasy computed property: those deep-compare each new result with
 * the last, and the comparison throws on the Temporal dates inside programme
 * items, which leaves the computed value stuck.
 */
export function useMySchedule() {
  const program = useStoreState((state) => state.program);
  const statusStore = useStoreState((state) => state.statusStore);
  return useMemo(
    () =>
      program.filter((item) => {
        const entry = statusStore[item.id];
        return !!entry && entry.status !== null;
      }),
    [program, statusStore]
  );
}
