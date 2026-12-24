import { createSignal, onMount, onCleanup, For, Show } from "solid-js";
import TransportEngine, { type TransportMission } from "../TransportEngine";
import SafeFlightLauncher from "../SafeFlightLauncher";
import { formatAirportDisplay } from "../AirportDatabase";
import Notify from "../../../shared/Notify";
import Storage from "../../../shared/Storage";
import { setGeoFSPaused } from "../../../core/GeoFSRuntime";
import Input from "../../../components/Input";
import {
  type AircraftTransportPreset,
} from "../../../assets/json/AircraftTransportDefs";
import FuelEngine from "../../fuel/FuelEngine";

interface ScenariosModalProps {
  onClose: () => void;
  onMissionSelected?: (mission: TransportMission) => void;
}

export default (props: ScenariosModalProps) => {
  const [missionPool, setMissionPool] = createSignal<TransportMission[]>([]);
  const [selectedCategory, setSelectedCategory] = createSignal<string>("All");
  const [searchTerm, setSearchTerm] = createSignal<string>("");
  const [sortBy, setSortBy] = createSignal<"revenue_desc" | "dist_asc" | "dist_desc">("revenue_desc");
  const [loadingMissionId, setLoadingMissionId] = createSignal<string | null>(null);
  const [hasActiveMission, setHasActiveMission] = createSignal<boolean>(false);
  const [maxDistanceFilter, setMaxDistanceFilter] = createSignal<number>(1200);
  const [isRefreshing, setIsRefreshing] = createSignal<boolean>(false);
  const [currentAircraftPreset, setCurrentAircraftPreset] = createSignal<AircraftTransportPreset | null>(null);
  const [currentAircraftName, setCurrentAircraftName] = createSignal<string>("");

  const categories = ["All", "Airliner", "Regional", "Bush / GA", "Cargo", "VIP"];

  const hasCurrentMission = async (): Promise<boolean> => {
    const careerModule = (unsafeWindow as any).__efiCareerModule;
    if (careerModule && typeof careerModule === "object" && "currentMission" in careerModule) {
      return Boolean(careerModule.currentMission);
    }
    return Boolean(await Storage.read("career_current_mission"));
  };

  const checkActiveMission = async () => {
    setHasActiveMission(await hasCurrentMission());
  };

  const loadCurrentPool = (forceSeed?: number) => {
    const geofs = (unsafeWindow as any).geofs;
    const ac = geofs?.aircraft?.instance;
    const lla = ac?.llaLocation || [41.2753, 28.7519];
    const mass = ac?.rigidBody?.mass || 2500;
    const acId = ac?.id || "1";

    const preset = TransportEngine.getAircraftPreset(acId, mass);
    setCurrentAircraftPreset(preset);
    setCurrentAircraftName(ac?.definition?.name || preset.name);

    const pool = TransportEngine.generate30MinDeterministicOperations(
      lla[0],
      lla[1],
      mass,
      acId,
      forceSeed
    );

    setMissionPool(pool);
  };

  // Immediate synchronous pool load on component creation to ensure reactive signals are ready
  loadCurrentPool();

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    loadCurrentPool(Date.now());
    Notify.successNow("Contract offerings successfully refreshed!");
    setTimeout(() => setIsRefreshing(false), 400);
  };

  onMount(() => {
    setGeoFSPaused((unsafeWindow as any).geofs, true);

    checkActiveMission();
    loadCurrentPool();
  });

  onCleanup(() => {
    if (!(globalThis as any).__efiNoRender) setGeoFSPaused((unsafeWindow as any).geofs, false);
  });

  const filteredMissions = () => {
    let list = [...missionPool()];

    // 1. Max Distance Slider Filter
    list = list.filter((m) => m.fixedDistanceNm <= maxDistanceFilter());

    // 2. Category Filter
    if (selectedCategory() !== "All") {
      list = list.filter((m) => m.category === selectedCategory());
    }

    // 3. Search Filter
    const q = searchTerm().trim().toLowerCase();
    if (q) {
      list = list.filter((m) => {
        const orig = formatAirportDisplay(m.originAirport);
        const dest = formatAirportDisplay(m.destinationAirport);
        return (
          m.originIcao.toLowerCase().includes(q) ||
          m.destinationIcao.toLowerCase().includes(q) ||
          orig.mainTitle.toLowerCase().includes(q) ||
          orig.subDetail.toLowerCase().includes(q) ||
          dest.mainTitle.toLowerCase().includes(q) ||
          dest.subDetail.toLowerCase().includes(q) ||
          m.aircraftModel.toLowerCase().includes(q)
        );
      });
    }

    // 4. Sort Filter
    if (sortBy() === "revenue_desc") {
      list.sort((a, b) => b.grossRevenue - a.grossRevenue);
    } else if (sortBy() === "dist_asc") {
      list.sort((a, b) => a.fixedDistanceNm - b.fixedDistanceNm);
    } else if (sortBy() === "dist_desc") {
      list.sort((a, b) => b.fixedDistanceNm - a.fixedDistanceNm);
    }

    return list;
  };

  const handleLaunchMission = async (mission: TransportMission) => {
    if (hasActiveMission() || await hasCurrentMission()) {
      setHasActiveMission(true);
      Notify.errorNow("You have an active contract. Complete or abort it first!");
      return;
    }

    setLoadingMissionId(mission.id);

    // Use SafeFlightLauncher to eliminate camera freeze and invisible aircraft
    const success = await SafeFlightLauncher.launchFlight({
      aircraftId: mission.aircraftId,
      originAirport: mission.originAirport,
      fuelPercent: mission.fuelRequiredPercent,
      onSuccess: async () => {
        const acceptedMission: TransportMission = {
          ...mission,
          isAccepted: true,
          acceptedAt: Date.now(),
          fuelStartGal: FuelEngine.isActive && Number.isFinite(FuelEngine.currentFuelGal)
            ? Math.max(0, FuelEngine.currentFuelGal)
            : undefined,
        };

        const careerModule = (unsafeWindow as any).__efiCareerModule;
        if (careerModule) {
          careerModule.currentMission = acceptedMission;
          careerModule.saveData();
        }

        const missionStored = await Storage.writeAsync("career_current_mission", acceptedMission);
        if (!missionStored) {
          Notify.warning("Flight started, but the active contract could not be durably saved.", "Career System");
        }

        Notify.success(
          `Contract Accepted! Fly to ${mission.destinationIcao}. Reward: $${mission.grossRevenue.toLocaleString()}`,
          "Dispatch"
        );

        if (props.onMissionSelected) {
          props.onMissionSelected(acceptedMission);
        }

        props.onClose();
      },
      onError: () => {
        setLoadingMissionId(null);
        // Keep the simulator paused if dispatch failed while this board remains open.
        setGeoFSPaused((unsafeWindow as any).geofs, true);
      }
    });

    if (!success) {
      setLoadingMissionId(null);
    }
  };

  const getSilhouetteIcon = (sil: string) => {
    switch (sil) {
      case "heavy": return "✈️";
      case "business": return "🛩️";
      case "turboprop": return "🛫";
      case "ga": return "🛩️";
      default: return "✈️";
    }
  };

  return (
    <div class="fixed inset-0 z-[999999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn font-sans select-none">
      <div class="relative w-full max-w-6xl h-[90vh] bg-gray-900 border border-gray-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-gray-100">

        {/* Header Bar */}
        <div class="flex items-center justify-between px-6 py-4 bg-gray-800/90 border-b border-gray-700/80">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-xl shadow-lg shadow-emerald-900/40">
              ✈️
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-lg font-black tracking-wide text-white">Commercial Flight Dispatch Board</h2>
                <span class="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-900/60 text-emerald-400 border border-emerald-700/50">
                  Live Operations
                </span>
              </div>
              <p class="text-xs text-gray-400">
                Procedural transport contracts originating from real GeoFS airfields
              </p>
            </div>
          </div>

          {/* Right Controls: Max Distance Slider + Refresh Button + Close */}
          <div class="flex items-center gap-4">
            <div class="w-48 bg-gray-900/60 px-3 py-1.5 rounded-lg border border-gray-700/60">
              <Input
                type="range"
                name="max_distance_slider"
                min={30}
                max={2000}
                step={25}
                unit="NM"
                label="Max Range"
                value={maxDistanceFilter()}
                onChange={(v: number) => setMaxDistanceFilter(v)}
                notifyMode="none"
              />
            </div>

            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing()}
              class="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all active:scale-95 disabled:opacity-50"
              title="Request new commercial flight contracts"
            >
              <span class={isRefreshing() ? "animate-spin" : ""}>🔄</span>
              <span>Refresh</span>
            </button>

            <button
              onClick={props.onClose}
              class="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white border border-gray-700 transition-colors"
              title="Close Board"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Active Aircraft Capabilities Banner */}
        <Show when={currentAircraftPreset()}>
          {(preset) => (
            <div class="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5 bg-emerald-950/40 border-b border-emerald-800/40 text-xs">
              <div class="flex items-center gap-2">
                <span class="text-emerald-400 font-bold">Active Aircraft:</span>
                <span class="font-black text-white">{currentAircraftName()}</span>
                <span class="px-2 py-0.5 text-[10px] font-bold bg-emerald-900/60 text-emerald-300 rounded border border-emerald-700/50">
                  {preset().category}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-4 text-gray-300 text-[11px] font-mono">
                <span>📏 Range: <b class="text-emerald-400">{preset().maxRangeNm} NM</b></span>
                <span>⚡ Cruise: <b class="text-emerald-400">{preset().cruiseSpeedKts} kts</b></span>
                <span>👥 Max Pax: <b class="text-emerald-400">{preset().maxPassengers}</b></span>
                <span>📦 Max Cargo: <b class="text-emerald-400">{preset().maxCargoKg.toLocaleString()} kg</b></span>
                <span>☁️ Ceiling: <b class="text-emerald-400">{preset().serviceCeilingFt.toLocaleString()} ft</b></span>
              </div>
            </div>
          )}
        </Show>

        {/* Filter & Search Toolbar */}
        <div class="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-gray-800/40 border-b border-gray-700/50">
          <div class="flex items-center gap-1.5 overflow-x-auto py-1">
            <For each={categories}>
              {(cat) => (
                <button
                  onClick={() => setSelectedCategory(cat)}
                  class={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    selectedCategory() === cat
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/50"
                      : "bg-gray-800/80 text-gray-300 hover:bg-gray-700 hover:text-white border border-gray-700/40"
                  }`}
                >
                  {cat}
                </button>
              )}
            </For>
          </div>

          <div class="flex items-center gap-3">
            <div class="relative w-64">
              <input
                type="text"
                placeholder="Search ICAO, airport, aircraft..."
                value={searchTerm()}
                onInput={(e) => setSearchTerm(e.currentTarget.value)}
                onKeyDown={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
                onKeyPress={(e) => e.stopPropagation()}
                class="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-900/90 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
              <span class="absolute left-2.5 top-2 text-gray-500 text-xs">🔍</span>
            </div>

            <select
              value={sortBy()}
              onChange={(e) => setSortBy(e.currentTarget.value as any)}
              onKeyDown={(e) => e.stopPropagation()}
              onKeyUp={(e) => e.stopPropagation()}
              class="px-3 py-1.5 text-xs bg-gray-900/90 border border-gray-700 rounded-lg text-gray-200 focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="revenue_desc">Highest Payout ($)</option>
              <option value="dist_asc">Shortest Flight (NM)</option>
              <option value="dist_desc">Longest Flight (NM)</option>
            </select>
          </div>
        </div>

        {/* Contract Offerings Cards Grid */}
        <div class="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 custom-scrollbar items-start">
          <For
            each={filteredMissions()}
            fallback={
              <div class="col-span-full flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-700 bg-gray-900/70 p-10 text-center text-gray-400">
                <span class="text-3xl">🛬</span>
                <p class="max-w-xl text-sm font-semibold text-gray-200">No reachable runway contracts match these filters.</p>
                <p class="max-w-xl text-xs">Increase the distance limit or move near a runway, then refresh the board. Offers are only created for real airfields within the assigned aircraft's range.</p>
              </div>
            }
          >
            {(mission) => {
              const orig = formatAirportDisplay(mission.originAirport);
              const dest = formatAirportDisplay(mission.destinationAirport);
              const isPax = mission.payload.type === "passenger";

              return (
                <div class="flex flex-col justify-between bg-gray-800/80 hover:bg-gray-800 border border-gray-700/70 hover:border-emerald-500/60 rounded-xl p-4 transition-all duration-200 shadow-lg hover:shadow-xl hover:shadow-black/50 group min-w-0 min-h-[420px]">
                  <div>
                    {/* Top Meta Line */}
                    <div class="flex items-center justify-between pb-2 mb-3 border-b border-gray-700/50">
                      <span class="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-gray-700/70 text-gray-300">
                        {mission.category}
                      </span>
                      <div class="text-right">
                        <div class="text-base font-black text-emerald-400 font-mono tracking-tight">
                          ${mission.grossRevenue.toLocaleString()}
                        </div>
                        <div class="text-[9px] text-gray-400">Fixed Contract Payout</div>
                      </div>
                    </div>

                    {/* Route Corridor */}
                    <div class="bg-gray-900/70 p-3 rounded-lg border border-gray-700/40 mb-3 space-y-2 overflow-hidden">
                      <div class="flex items-center justify-between gap-2">
                        <div class="min-w-0 flex-1">
                          <div class="text-sm font-black text-white font-mono">{mission.originIcao}</div>
                          <div class="text-[10px] text-gray-300 font-medium truncate" title={orig.mainTitle}>
                            {orig.mainTitle}
                          </div>
                          <div class="text-[9px] text-gray-500 truncate" title={orig.subDetail}>{orig.subDetail}</div>
                        </div>

                        <div class="flex flex-col items-center px-2 shrink-0">
                          <span class="text-[10px] font-bold text-gray-400 font-mono whitespace-nowrap">{mission.fixedDistanceNm} NM</span>
                          <div class="w-14 h-0.5 bg-gradient-to-r from-emerald-500/30 via-emerald-400 to-emerald-500/30 my-1 relative">
                            <span class="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[10px]">✈️</span>
                          </div>
                          <span class="text-[9px] text-emerald-400 font-mono font-bold whitespace-nowrap">{mission.initialBearingFormatted}</span>
                        </div>

                        <div class="text-right min-w-0 flex-1">
                          <div class="text-sm font-black text-white font-mono">{mission.destinationIcao}</div>
                          <div class="text-[10px] text-gray-300 font-medium truncate" title={dest.mainTitle}>
                            {dest.mainTitle}
                          </div>
                          <div class="text-[9px] text-gray-500 truncate" title={dest.subDetail}>{dest.subDetail}</div>
                        </div>
                      </div>
                    </div>

                    {/* Aircraft & Manifest Details */}
                    <div class="grid grid-cols-2 gap-2 text-xs mb-3">
                      <div class="bg-gray-900/50 p-2 rounded border border-gray-700/30 min-w-0">
                        <div class="text-[9px] text-gray-400 uppercase font-semibold">Assigned Aircraft</div>
                        <div class="font-bold text-gray-200 truncate flex items-center gap-1 mt-0.5 min-w-0" title={mission.aircraftModel}>
                          <span class="shrink-0">{getSilhouetteIcon(mission.silhouette)}</span>
                          <span class="truncate">{mission.aircraftModel}</span>
                        </div>
                      </div>

                      <div class="bg-gray-900/50 p-2 rounded border border-gray-700/30 min-w-0">
                        <div class="text-[9px] text-gray-400 uppercase font-semibold">Manifest Payload</div>
                        <div class="font-bold text-amber-400 flex items-center gap-1 mt-0.5 min-w-0">
                          <span class="shrink-0">{isPax ? "👥" : "📦"}</span>
                          <span class="truncate">
                            {isPax
                              ? `${mission.payload.amount} Passengers`
                              : `${mission.payload.amount.toLocaleString()} kg Cargo`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Operational Limits */}
                    <div class="flex items-center justify-between text-[10px] text-gray-400 bg-gray-900/30 px-2 py-1 rounded">
                      <span>⏱️ Est. Time: {Math.round(mission.expectedDurationMs / 60000)} min</span>
                      <span>⌛ Limit: {Math.round(mission.timeLimitMs / 60000)} min</span>
                      <span>⛽ Min. Fuel: {mission.fuelRequiredPercent}%</span>
                      <span>⚓ Dep. Fee: ${mission.baseHandlingFee}</span>
                    </div>

                    {/* Compatibility Status with Current Aircraft */}
                    {(() => {
                      const curPreset = currentAircraftPreset();
                      const exceedsRange = curPreset ? mission.fixedDistanceNm > curPreset.maxRangeNm : false;
                      const exceedsPayload = curPreset
                        ? isPax
                          ? mission.payload.amount > curPreset.maxPassengers
                          : mission.payload.amount > curPreset.maxCargoKg
                        : false;

                      return (
                        <div class="mt-2 flex items-center justify-between text-[10px] px-2 py-1 rounded bg-gray-900/60 border border-gray-700/40">
                          <Show
                            when={exceedsRange || exceedsPayload}
                            fallback={
                              <span class="text-emerald-400 font-bold flex items-center gap-1">
                                <span>✅</span>
                                <span>Compatible with Active Aircraft</span>
                              </span>
                            }
                          >
                            <span class="text-amber-400 font-bold flex items-center gap-1">
                              <span>⚠️</span>
                              <span>
                                {exceedsRange && exceedsPayload
                                  ? "Exceeds Range & Payload"
                                  : exceedsRange
                                  ? `Exceeds Range (${mission.fixedDistanceNm} > ${curPreset?.maxRangeNm} NM)`
                                  : "Exceeds Payload Capacity"}
                              </span>
                            </span>
                          </Show>
                          <span class="text-[9px] text-gray-400">
                            {mission.aircraftId === String((unsafeWindow as any).geofs?.aircraft?.instance?.id)
                              ? "Current Model"
                              : "Auto-swaps on spawn"}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Accept & Dispatch Action */}
                  <div class="mt-auto pt-3 border-t border-gray-700/40 shrink-0 w-full">
                    <button
                      onClick={() => handleLaunchMission(mission)}
                      disabled={loadingMissionId() !== null || hasActiveMission()}
                      class={`w-full py-2.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md ${
                        hasActiveMission()
                          ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                          : "bg-emerald-600 hover:bg-emerald-500 text-white hover:shadow-emerald-900/50 active:scale-[0.98]"
                      }`}
                    >
                      <Show
                        when={loadingMissionId() === mission.id}
                        fallback={
                          <>
                            <span>🛫</span>
                            <span>Accept & Spawn On Runway</span>
                          </>
                        }
                      >
                        <span class="animate-spin">🔄</span>
                        <span>Configuring Aircraft & Runway...</span>
                      </Show>
                    </button>
                  </div>
                </div>
              );
            }}
          </For>
        </div>

      </div>
    </div>
  );
};
