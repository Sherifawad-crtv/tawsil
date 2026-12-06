import {
  ApartmentIcon,
  BadgeIcon,
  BlockIcon,
  CalendarAddOnIcon,
  CancelIcon,
  CheckCircleIcon,
  EventIcon,
  GroupsIcon,
  Inventory2Icon,
  PersonIcon,
  ReceiptLongIcon,
  RouteIcon,
  SavingsIcon,
  ScheduleIcon,
  StarIcon,
  WarningIcon,
  DirectionsBusIcon,
  type AppIcon,
} from "../components/icons";
import { getActiveOrderCountForDriver, getActiveTeamMemberForRole } from "./selectors";
import { vehicleStatus } from "./fleet";
import type { Client, Contractor, Driver, MonthlyOrder, Order, Role, TeamMember, Vehicle } from "./types";

/**
 * The collective numbers shown above each list screen. Every screen builds one
 * pool of figures from the data in view, then each role picks the four that
 * matter to its job (Sales: accounts and revenue; Supply: what can be
 * allocated; Operations: what is moving and what is overdue; Admin and
 * Executive: the whole picture). Figures are totals for the screen, not for
 * the current search or filters.
 */
export interface Insight {
  label: string;
  value: string | number;
  hint?: string;
  icon: AppIcon;
  accent?: "blue" | "navy" | "amber" | "green";
}

const n = (v: number) => v.toLocaleString("en-US");
const egp = (v: number) => Math.round(v).toLocaleString("en-US");
const DAY = 24 * 60 * 60 * 1000;

type Pool = Record<string, Insight>;
type Picks = Partial<Record<Role, string[]>> & { default: string[] };

function pick(pool: Pool, picks: Picks, role: Role): Insight[] {
  return (picks[role] ?? picks.default).map((k) => pool[k]).filter(Boolean);
}

/** Licence dates already past, or falling due within 60 days. */
function dueForRenewal(date: string, now: number) {
  return new Date(date).getTime() <= now + 60 * DAY;
}

const inMotion = (o: Order) => o.status === "Assigned" || o.status === "In Progress";

/* ───────────── Orders (the list is already scoped to the role) ───────────── */

export function ordersInsights(scoped: Order[], role: Role, now = Date.now()): Insight[] {
  const pending = scoped.filter((o) => o.status === "Pending");
  const moving = scoped.filter(inMotion);
  const lastChange = (o: Order) => new Date(o.statusHistory[o.statusHistory.length - 1]?.timestamp ?? o.createdAt).getTime();
  const waits = pending.map((o) => (now - lastChange(o)) / 3_600_000).filter((h) => h >= 0);
  const oldest = waits.length ? Math.max(...waits) : 0;
  const pool: Pool = {
    total: { label: "Total orders", value: n(scoped.length), icon: ReceiptLongIcon, accent: "navy" },
    pending: { label: "Pending", value: n(pending.length), hint: "awaiting allocation", icon: ScheduleIcon, accent: "amber" },
    moving: { label: "In motion", value: n(moving.length), hint: "assigned or driving", icon: RouteIcon, accent: "blue" },
    completed: { label: "Completed", value: n(scoped.filter((o) => o.status === "Completed").length), icon: CheckCircleIcon, accent: "green" },
    cancelled: { label: "Cancelled", value: n(scoped.filter((o) => o.status === "Cancelled").length), icon: CancelIcon, accent: "navy" },
    unassigned: { label: "No contractor yet", value: n(pending.filter((o) => !o.contractorId).length), hint: "need a contractor", icon: GroupsIcon, accent: "amber" },
    waiting: { label: "Waiting over 24h", value: n(waits.filter((h) => h > 24).length), hint: "allocate these first", icon: WarningIcon, accent: "amber" },
    oldest: { label: "Longest wait", value: oldest ? `${Math.round(oldest)}h` : "—", hint: "oldest pending order", icon: ScheduleIcon, accent: "navy" },
    inProgress: { label: "On the road", value: n(scoped.filter((o) => o.status === "In Progress").length), icon: RouteIcon, accent: "green" },
    assigned: { label: "Assigned, not started", value: n(scoped.filter((o) => o.status === "Assigned").length), icon: BadgeIcon, accent: "blue" },
    podOpen: { label: "Proof of delivery open", value: n(moving.filter((o) => o.podRequired && !o.podUploaded).length), hint: "still to be uploaded", icon: Inventory2Icon, accent: "amber" },
  };
  return pick(pool, { Supply: ["pending", "unassigned", "waiting", "oldest"], Operations: ["moving", "inProgress", "assigned", "podOpen"], default: ["total", "pending", "moving", "completed"] }, role);
}

/* ───────────── Clients ───────────── */

export function clientsInsights(clients: Client[], orders: Order[], teamMembers: TeamMember[], role: Role): Insight[] {
  const active = clients.filter((c) => c.active).length;
  const countOrders = (pred: (o: Order) => boolean) => new Set(orders.filter(pred).map((o) => o.clientId)).size;
  const rep = getActiveTeamMemberForRole(teamMembers, "Sales");
  const mine = rep ? clients.filter((c) => c.salesRepId === rep.id).length : 0;
  const byClient = new Map<string, number>();
  orders.forEach((o) => byClient.set(o.clientId, (byClient.get(o.clientId) ?? 0) + 1));
  const top = [...byClient.entries()].sort((a, b) => b[1] - a[1])[0];
  const topName = top ? clients.find((c) => c.id === top[0])?.name : undefined;
  const pool: Pool = {
    total: { label: "Total clients", value: n(clients.length), icon: ApartmentIcon, accent: "navy" },
    active: { label: "Active clients", value: n(active), hint: `${n(clients.length - active)} inactive`, icon: CheckCircleIcon, accent: "green" },
    inactive: { label: "Inactive", value: n(clients.length - active), hint: "not booking", icon: BlockIcon, accent: "amber" },
    mine: { label: "Your accounts", value: n(mine), hint: rep ? `${rep.name}'s book` : undefined, icon: PersonIcon, accent: "blue" },
    orders: { label: "Orders placed", value: n(orders.length), hint: topName ? `most: ${topName}` : undefined, icon: ReceiptLongIcon, accent: "blue" },
    waitingClients: { label: "Clients waiting", value: n(countOrders((o) => o.status === "Pending")), hint: "have pending orders", icon: ScheduleIcon, accent: "amber" },
    pendingOrders: { label: "Pending orders", value: n(orders.filter((o) => o.status === "Pending").length), hint: "across all clients", icon: Inventory2Icon, accent: "amber" },
    movingClients: { label: "Clients with trips", value: n(countOrders(inMotion)), hint: "trips under way", icon: RouteIcon, accent: "green" },
    movingOrders: { label: "Orders in motion", value: n(orders.filter(inMotion).length), icon: DirectionsBusIcon, accent: "blue" },
  };
  return pick(
    pool,
    { Sales: ["total", "active", "mine", "orders"], Supply: ["total", "waitingClients", "pendingOrders", "active"], Operations: ["total", "movingClients", "movingOrders", "active"], default: ["total", "active", "inactive", "orders"] },
    role,
  );
}

/* ───────────── Contractors ───────────── */

export function contractorsInsights(contractors: Contractor[], drivers: Driver[], vehicles: Vehicle[], orders: Order[], role: Role, now = Date.now()): Insight[] {
  const activeContractors = contractors.filter((c) => c.active);
  const freeDrivers = drivers.filter((d) => d.active && getActiveOrderCountForDriver(orders, d.id) === 0);
  const freeVehicles = vehicles.filter((v) => vehicleStatus(v, orders) === "Available");
  const withCapacity = contractors.filter((c) => c.active && freeDrivers.some((d) => d.contractorId === c.id) && freeVehicles.some((v) => v.contractorId === c.id)).length;
  const busyContractors = new Set(orders.filter((o) => inMotion(o) && o.contractorId).map((o) => o.contractorId)).size;
  const busyDrivers = drivers.filter((d) => d.active && getActiveOrderCountForDriver(orders, d.id) > 0).length;
  const renew = drivers.filter((d) => dueForRenewal(d.licenseExpiry, now)).length + vehicles.filter((v) => dueForRenewal(v.licenseExpiry, now)).length;
  const pool: Pool = {
    total: { label: "Total contractors", value: n(contractors.length), icon: GroupsIcon, accent: "navy" },
    active: { label: "Active contractors", value: n(activeContractors.length), hint: `${n(contractors.length - activeContractors.length)} inactive`, icon: CheckCircleIcon, accent: "green" },
    drivers: { label: "Drivers", value: n(drivers.length), hint: `${n(drivers.filter((d) => d.active).length)} active`, icon: PersonIcon, accent: "blue" },
    vehicles: { label: "Vehicles", value: n(vehicles.length), hint: `${n(vehicles.filter((v) => v.active).length)} active`, icon: DirectionsBusIcon, accent: "blue" },
    freeDrivers: { label: "Drivers free now", value: n(freeDrivers.length), hint: "ready to allocate", icon: PersonIcon, accent: "green" },
    freeVehicles: { label: "Vehicles free now", value: n(freeVehicles.length), hint: "ready to allocate", icon: DirectionsBusIcon, accent: "green" },
    capacity: { label: "With capacity", value: n(withCapacity), hint: "a free driver and vehicle", icon: BadgeIcon, accent: "blue" },
    busy: { label: "Contractors on trips", value: n(busyContractors), hint: "orders in motion", icon: RouteIcon, accent: "blue" },
    busyDrivers: { label: "Drivers on orders", value: n(busyDrivers), icon: RouteIcon, accent: "green" },
    renew: { label: "Licences to renew", value: n(renew), hint: "due within 60 days", icon: WarningIcon, accent: "amber" },
  };
  return pick(
    pool,
    { Supply: ["total", "freeDrivers", "freeVehicles", "capacity"], Operations: ["busy", "busyDrivers", "renew", "active"], default: ["total", "active", "drivers", "vehicles"] },
    role,
  );
}

/* ───────────── Resources: drivers ───────────── */

export function driversInsights(drivers: Driver[], orders: Order[], role: Role, now = Date.now()): Insight[] {
  const active = drivers.filter((d) => d.active);
  const onOrder = active.filter((d) => getActiveOrderCountForDriver(orders, d.id) > 0);
  const free = active.length - onOrder.length;
  const rating = active.length ? active.reduce((s, d) => s + d.rating, 0) / active.length : 0;
  const renew = drivers.filter((d) => dueForRenewal(d.licenseExpiry, now)).length;
  const pool: Pool = {
    total: { label: "Total drivers", value: n(drivers.length), icon: GroupsIcon, accent: "navy" },
    active: { label: "Active drivers", value: n(active.length), hint: `${n(drivers.length - active.length)} inactive`, icon: CheckCircleIcon, accent: "green" },
    onOrder: { label: "On an order", value: n(onOrder.length), hint: "assigned or driving", icon: RouteIcon, accent: "blue" },
    free: { label: "Free now", value: n(free), hint: "active, no order", icon: PersonIcon, accent: "green" },
    inactive: { label: "Inactive", value: n(drivers.length - active.length), icon: BlockIcon, accent: "amber" },
    rating: { label: "Average rating", value: rating ? rating.toFixed(2) : "—", hint: "active drivers", icon: StarIcon, accent: "amber" },
    renew: { label: "Licences to renew", value: n(renew), hint: "due within 60 days", icon: WarningIcon, accent: "amber" },
  };
  return pick(pool, { Supply: ["free", "onOrder", "inactive", "renew"], Operations: ["onOrder", "free", "renew", "rating"], default: ["total", "active", "onOrder", "rating"] }, role);
}

/* ───────────── Resources: vehicles ───────────── */

export function vehiclesInsights(vehicles: Vehicle[], orders: Order[], role: Role, now = Date.now()): Insight[] {
  const by = (s: string) => vehicles.filter((v) => vehicleStatus(v, orders) === s).length;
  const renew = vehicles.filter((v) => dueForRenewal(v.licenseExpiry, now)).length;
  const pool: Pool = {
    total: { label: "Total vehicles", value: n(vehicles.length), icon: DirectionsBusIcon, accent: "navy" },
    available: { label: "Available", value: n(by("Available")), hint: "free to allocate", icon: CheckCircleIcon, accent: "green" },
    assigned: { label: "Assigned", value: n(by("Assigned")), hint: "waiting to start", icon: BadgeIcon, accent: "blue" },
    progress: { label: "In progress", value: n(by("In Progress")), hint: "on the road", icon: RouteIcon, accent: "green" },
    onOrder: { label: "On an order", value: n(by("Assigned") + by("In Progress")), icon: RouteIcon, accent: "blue" },
    inactive: { label: "Inactive", value: n(by("Inactive")), icon: BlockIcon, accent: "amber" },
    renew: { label: "Licences to renew", value: n(renew), hint: "due within 60 days", icon: WarningIcon, accent: "amber" },
  };
  return pick(pool, { Supply: ["available", "assigned", "inactive", "renew"], Operations: ["progress", "assigned", "renew", "available"], default: ["total", "available", "onOrder", "inactive"] }, role);
}

/* ───────────── Monthly orders ───────────── */

export function monthlyInsights(contracts: MonthlyOrder[], role: Role): Insight[] {
  const active = contracts.filter((c) => c.status === "Active");
  const days = contracts.reduce((s, c) => s + c.dates.length, 0);
  const done = contracts.reduce((s, c) => s + c.executedDates.length, 0);
  const remaining = (c: MonthlyOrder) => c.dates.length - c.executedDates.length;
  const perDay = active.reduce((s, c) => s + c.clientPricePerDayEGP, 0);
  const margin = active.reduce((s, c) => s + (c.clientPricePerDayEGP - c.contractorPricePerDayEGP), 0);
  const pool: Pool = {
    total: { label: "Total contracts", value: n(contracts.length), hint: `${n(contracts.filter((c) => c.status === "Completed").length)} completed`, icon: CalendarAddOnIcon, accent: "navy" },
    active: { label: "Active contracts", value: n(active.length), hint: `${n(contracts.filter((c) => c.status === "Draft").length)} draft`, icon: CheckCircleIcon, accent: "green" },
    progress: { label: "Days executed", value: days ? `${Math.round((done / days) * 100)}%` : "—", hint: `${n(done)} of ${n(days)} days`, icon: EventIcon, accent: "blue" },
    value: { label: "Contract value", value: egp(perDay), hint: "EGP per day, active", icon: ReceiptLongIcon, accent: "blue" },
    margin: { label: "Margin", value: egp(margin), hint: "EGP per day, active", icon: SavingsIcon, accent: "green" },
    ending: { label: "Ending soon", value: n(active.filter((c) => remaining(c) <= 14).length), hint: "14 days or fewer left", icon: WarningIcon, accent: "amber" },
    left: { label: "Days remaining", value: n(active.reduce((s, c) => s + remaining(c), 0)), hint: "across active contracts", icon: ScheduleIcon, accent: "navy" },
    noContractor: { label: "No contractor yet", value: n(contracts.filter((c) => !c.contractorId && c.status !== "Completed").length), hint: "need allocating", icon: GroupsIcon, accent: "amber" },
  };
  return pick(
    pool,
    { Sales: ["active", "progress", "value", "ending"], Supply: ["active", "noContractor", "left", "ending"], Operations: ["active", "ending", "progress", "left"], default: ["total", "active", "value", "margin"] },
    role,
  );
}
