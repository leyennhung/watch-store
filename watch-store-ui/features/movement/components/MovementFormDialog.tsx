
'use client';

import {
  useEffect,
  useState,
  type FormEvent,
} from 'react';

import type {
  AdminMovement,
  MovementRequest,
  MovementType,
} from '../types/movement.type';
import { MOVEMENT_TYPE_LABELS, MOVEMENT_TYPES } from '../utils/movement-options';


type Props = {
  open: boolean;
  movement: AdminMovement | null;
  busy: boolean;
  onClose: () => void;
  onSave: (payload: MovementRequest) => Promise<void>;
};

const inp =
  'w-full rounded bg-[#f6f2e9] px-3 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:ring-1 focus:ring-[#9a7b3c] aria-[invalid=true]:ring-1 aria-[invalid=true]:ring-red-500 disabled:opacity-60';

const lab =
  'mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-stone-600';

function numberToInput(value: number | null | undefined) {
  return value == null ? '' : String(value);
}

function parseOptionalInteger(value: string): number | null {
  return value.trim() === '' ? null : Number(value);
}

export default function MovementFormDialog(props: Props) {
  if (!props.open) return null;

  return (
    <MovementFormContent
      key={props.movement?.id ?? 'create'}
      {...props}
    />
  );
}

function MovementFormContent({
  movement,
  busy,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState(movement?.name ?? '');

  const [type, setType] = useState<MovementType | ''>(
    movement?.type ?? ''
  );

  const [manufacturer, setManufacturer] = useState(
    movement?.manufacturer ?? ''
  );

  const [powerReserve, setPowerReserve] = useState(
    numberToInput(movement?.powerReserve)
  );

  const [jewelCount, setJewelCount] = useState(
    numberToInput(movement?.jewelCount)
  );

  const [frequency, setFrequency] = useState(
    numberToInput(movement?.frequency)
  );

  const [description, setDescription] = useState(
    movement?.description ?? ''
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState('');

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [busy, onClose]);

  function validate() {
    const next: Record<string, string> = {};

    if (!name.trim()) {
      next.name = 'Vui lòng nhập tên bộ máy.';
    } else if (name.trim().length > 100) {
      next.name = 'Tên bộ máy tối đa 100 ký tự.';
    }

    if (!type) {
      next.type = 'Vui lòng chọn loại bộ máy.';
    }

    if (manufacturer.trim().length > 100) {
      next.manufacturer = 'Nhà sản xuất tối đa 100 ký tự.';
    }

    const numberFields = [
      { key: 'powerReserve', value: powerReserve, label: 'Thời gian trữ cót' },
      { key: 'jewelCount', value: jewelCount, label: 'Số chân kính' },
      { key: 'frequency', value: frequency, label: 'Tần số' },
    ];

    for (const field of numberFields) {
      if (field.value.trim() === '') continue;

      const value = Number(field.value);

      if (
        !Number.isSafeInteger(value) ||
        value < 0 ||
        value > 2147483647
      ) {
        next[field.key] =
          `${field.label} phải là số nguyên từ 0 đến 2147483647.`;
      }
    }

    return next;
  }

  const err = (key: string) =>
    errors[key] ? (
      <p role="alert" className="mt-1 text-[11px] text-red-600">
        {errors[key]}
      </p>
    ) : null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBanner('');

    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !type) return;

    const payload: MovementRequest = {
      name: name.trim(),
      type,
      manufacturer: manufacturer.trim() || null,
      powerReserve: parseOptionalInteger(powerReserve),
      jewelCount: parseOptionalInteger(jewelCount),
      frequency: parseOptionalInteger(frequency),
      description: description.trim() || null,
    };

    try {
      await onSave(payload);
    } catch (error) {
      setBanner(
        error instanceof Error
          ? error.message
          : 'Không thể lưu bộ máy.'
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="movement-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="my-8 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <h2
            id="movement-form-title"
            className="font-display text-2xl text-[#0f1f3d]"
          >
            {movement
              ? `Chỉnh Sửa: ${movement.name}`
              : 'Thêm Bộ Máy Mới'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Đóng"
            className="text-stone-400 hover:text-stone-700 disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        {/* ERROR */}
        {banner && (
          <p
            role="alert"
            className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700"
          >
            {banner}
          </p>
        )}

        {/* FIELDS */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {/* NAME */}
          <div className="sm:col-span-2">
            <label htmlFor="movement-name" className={lab}>
              Tên bộ máy *
            </label>

            <input
              id="movement-name"
              autoFocus
              value={name}
              maxLength={100}
              disabled={busy}
              aria-invalid={!!errors.name}
              placeholder="Ví dụ: Omega Calibre 8800"
              className={inp}
              onChange={e => setName(e.target.value)}
            />

            {err('name')}
          </div>

          {/* TYPE */}
          <div>
            <label htmlFor="movement-type" className={lab}>
              Loại bộ máy *
            </label>

            <select
              id="movement-type"
              value={type}
              disabled={busy}
              aria-invalid={!!errors.type}
              className={inp}
              onChange={e =>
                setType(e.target.value as MovementType | '')
              }
            >
              <option value="">— Chọn loại bộ máy —</option>

              {MOVEMENT_TYPES.map(value => (
                <option key={value} value={value}>
                  {MOVEMENT_TYPE_LABELS[value]}
                </option>
              ))}
            </select>

            {err('type')}
          </div>

          {/* MANUFACTURER */}
          <div>
            <label htmlFor="movement-manufacturer" className={lab}>
              Nhà sản xuất
            </label>

            <input
              id="movement-manufacturer"
              value={manufacturer}
              maxLength={100}
              disabled={busy}
              aria-invalid={!!errors.manufacturer}
              placeholder="Ví dụ: Omega"
              className={inp}
              onChange={e => setManufacturer(e.target.value)}
            />

            {err('manufacturer')}
          </div>

          {/* POWER RESERVE */}
          <div>
            <label htmlFor="movement-power" className={lab}>
              Thời gian trữ cót (giờ)
            </label>

            <input
              id="movement-power"
              type="number"
              min={0}
              step={1}
              value={powerReserve}
              disabled={busy}
              aria-invalid={!!errors.powerReserve}
              placeholder="Ví dụ: 55"
              className={inp}
              onChange={e => setPowerReserve(e.target.value)}
            />

            {err('powerReserve')}
          </div>

          {/* JEWEL COUNT */}
          <div>
            <label htmlFor="movement-jewels" className={lab}>
              Số chân kính
            </label>

            <input
              id="movement-jewels"
              type="number"
              min={0}
              step={1}
              value={jewelCount}
              disabled={busy}
              aria-invalid={!!errors.jewelCount}
              placeholder="Ví dụ: 35"
              className={inp}
              onChange={e => setJewelCount(e.target.value)}
            />

            {err('jewelCount')}
          </div>

          {/* FREQUENCY */}
          <div className="sm:col-span-2">
            <label htmlFor="movement-frequency" className={lab}>
              Tần số (vph)
            </label>

            <input
              id="movement-frequency"
              type="number"
              min={0}
              step={1}
              value={frequency}
              disabled={busy}
              aria-invalid={!!errors.frequency}
              placeholder="Ví dụ: 25200"
              className={inp}
              onChange={e => setFrequency(e.target.value)}
            />

            {err('frequency')}
          </div>

          {/* DESCRIPTION */}
          <div className="sm:col-span-2">
            <label htmlFor="movement-description" className={lab}>
              Mô tả
            </label>

            <textarea
              id="movement-description"
              rows={4}
              value={description}
              disabled={busy}
              className={inp}
              placeholder="Mô tả chi tiết về bộ máy đồng hồ"
              onChange={e => setDescription(e.target.value)}
            />
          </div>
        </div>

        {/* ACTIONS */}
        <div className="mt-6 flex justify-end gap-2 text-[11px] font-semibold uppercase tracking-wider">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded border border-stone-300 px-4 py-2.5 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="submit"
            disabled={busy}
            className="rounded bg-[#0f1f3d] px-5 py-2.5 text-white disabled:opacity-60"
          >
            {busy
              ? 'Đang lưu…'
              : movement
                ? 'Lưu thay đổi'
                : 'Thêm bộ máy'}
          </button>
        </div>
      </form>
    </div>
  );
}
