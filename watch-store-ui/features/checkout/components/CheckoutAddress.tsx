'use client';

import type { ShippingAddressRequest } from '../types/shipping.type';

import {
  useProvinces,
  useDistricts,
  useWards,
} from '../hooks/useShippingAddress';

interface CheckoutAddressProps {
  value: ShippingAddressRequest;
  disabled?: boolean;
  onChange: (value: ShippingAddressRequest) => void;
}

const INPUT_CLASS =
  'mt-2 w-full rounded-lg border border-stone-200 bg-white px-3 py-3 text-sm text-[#0f1f3d] outline-none transition-colors placeholder:text-stone-400 focus:border-[#9a7b3c] disabled:cursor-not-allowed disabled:bg-stone-50';

const LABEL_CLASS =
  'text-xs font-medium text-stone-700';

export default function CheckoutAddress({
  value,
  disabled = false,
  onChange,
}: CheckoutAddressProps) {
  const provincesQuery = useProvinces();

  const districtsQuery = useDistricts(value.provinceId);

  const wardsQuery = useWards(value.districtId);

  const provinces = provincesQuery.data ?? [];
  const districts = districtsQuery.data ?? [];
  const wards = wardsQuery.data ?? [];

  // Cập nhật một trường thông tin nhận hàng.
  const updateField = <K extends keyof ShippingAddressRequest,>(
    key: K,
    fieldValue: ShippingAddressRequest[K],
  ) => {
    onChange({
      ...value,
      [key]: fieldValue,
    });
  };

  // Đổi tỉnh phải reset huyện và xã.
  const handleProvinceChange = (provinceId: number) => {
    onChange({
      ...value,
      provinceId,
      districtId: 0,
      wardCode: '',
    });
  };

  // Đổi huyện phải reset xã.
  const handleDistrictChange = (districtId: number) => {
    onChange({
      ...value,
      districtId,
      wardCode: '',
    });
  };

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f6f2e9] text-xs font-semibold text-[#9a7b3c]">
          01
        </span>

        <div>
          <h2 className="font-display text-xl text-[#0f1f3d]">
            Thông tin nhận hàng
          </h2>

          <p className="mt-1 text-xs text-stone-500">
            Vui lòng nhập đầy đủ thông tin để giao hàng.
          </p>
        </div>
      </div>

      <fieldset disabled={disabled} className="mt-6 space-y-5">

        {/* Họ tên và số điện thoại */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={LABEL_CLASS}>
            Họ và tên <span className="text-red-500">*</span>

            <input
              type="text"
              autoComplete="name"
              value={value.recipientName}
              maxLength={150}
              required
              placeholder="Nhập họ và tên"
              onChange={event =>
                updateField('recipientName', event.target.value)
              }
              className={INPUT_CLASS}
            />
          </label>

          <label className={LABEL_CLASS}>
            Số điện thoại <span className="text-red-500">*</span>

            <input
              type="tel"
              autoComplete="tel"
              value={value.recipientPhone}
              maxLength={20}
              required
              placeholder="Nhập số điện thoại"
              onChange={event =>
                updateField('recipientPhone', event.target.value)
              }
              className={INPUT_CLASS}
            />
          </label>
        </div>

        {/* Email */}
        <label className={`block ${LABEL_CLASS}`}>
          Email
          <span className="ml-1 font-normal text-stone-400">
            (Không bắt buộc)
          </span>

          <input
            type="email"
            autoComplete="email"
            value={value.recipientEmail ?? ''}
            maxLength={255}
            placeholder="Nhập địa chỉ email"
            onChange={event =>
              updateField('recipientEmail', event.target.value)
            }
            className={INPUT_CLASS}
          />
        </label>

        {/* Địa chỉ hành chính */}
        <div className="grid gap-4 sm:grid-cols-3">

          {/* Tỉnh / Thành phố */}
          <div>
            <label className={LABEL_CLASS}>
              Tỉnh / Thành phố <span className="text-red-500">*</span>

              <select
                value={value.provinceId}
                disabled={provincesQuery.isPending}
                onChange={event =>
                  handleProvinceChange(Number(event.target.value))
                }
                className={INPUT_CLASS}
              >
                <option value={0}>
                  {provincesQuery.isPending
                    ? 'Đang tải...'
                    : 'Chọn tỉnh/thành phố'}
                </option>

                {provinces.map(province => (
                  <option
                    key={province.provinceId}
                    value={province.provinceId}
                  >
                    {province.provinceName}
                  </option>
                ))}
              </select>
            </label>

            {provincesQuery.isError && (
              <button
                type="button"
                onClick={() => void provincesQuery.refetch()}
                className="mt-2 text-xs text-red-600 hover:underline"
              >
                Không tải được tỉnh. Thử lại
              </button>
            )}
          </div>

          {/* Quận / Huyện */}
          <div>
            <label className={LABEL_CLASS}>
              Quận / Huyện <span className="text-red-500">*</span>

              <select
                value={value.districtId}
                disabled={
                  !value.provinceId ||
                  districtsQuery.isFetching ||
                  districtsQuery.isError
                }
                onChange={event =>
                  handleDistrictChange(Number(event.target.value))
                }
                className={INPUT_CLASS}
              >
                <option value={0}>
                  {districtsQuery.isFetching
                    ? 'Đang tải...'
                    : 'Chọn quận/huyện'}
                </option>

                {districts.map(district => (
                  <option
                    key={district.districtId}
                    value={district.districtId}
                  >
                    {district.districtName}
                  </option>
                ))}
              </select>
            </label>

            {districtsQuery.isError && (
              <button
                type="button"
                onClick={() => void districtsQuery.refetch()}
                className="mt-2 text-xs text-red-600 hover:underline"
              >
                Không tải được huyện. Thử lại
              </button>
            )}
          </div>

          {/* Phường / Xã */}
          <div>
            <label className={LABEL_CLASS}>
              Phường / Xã <span className="text-red-500">*</span>

              <select
                value={value.wardCode}
                disabled={
                  !value.districtId ||
                  wardsQuery.isFetching ||
                  wardsQuery.isError
                }
                onChange={event =>
                  updateField('wardCode', event.target.value)
                }
                className={INPUT_CLASS}
              >
                <option value="">
                  {wardsQuery.isFetching
                    ? 'Đang tải...'
                    : 'Chọn phường/xã'}
                </option>

                {wards.map(ward => (
                  <option
                    key={ward.wardCode}
                    value={ward.wardCode}
                  >
                    {ward.wardName}
                  </option>
                ))}
              </select>
            </label>

            {wardsQuery.isError && (
              <button
                type="button"
                onClick={() => void wardsQuery.refetch()}
                className="mt-2 text-xs text-red-600 hover:underline"
              >
                Không tải được xã. Thử lại
              </button>
            )}
          </div>
        </div>

        {/* Địa chỉ chi tiết */}
        <label className={`block ${LABEL_CLASS}`}>
          Địa chỉ chi tiết <span className="text-red-500">*</span>

          <input
            type="text"
            autoComplete="street-address"
            value={value.addressDetail}
            maxLength={500}
            required
            placeholder="Số nhà, tên đường, tòa nhà..."
            onChange={event =>
              updateField('addressDetail', event.target.value)
            }
            className={INPUT_CLASS}
          />
        </label>
      </fieldset>

      <div className="mt-5 rounded-lg bg-stone-50 px-4 py-3">
        <p className="text-[11px] leading-relaxed text-stone-500">
          Thông tin nhận hàng sẽ được sử dụng để tính phí vận chuyển
          và giao sản phẩm đến địa chỉ của bạn.
        </p>
      </div>
    </section>
  );
}