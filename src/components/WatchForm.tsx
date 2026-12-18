// [새로 작성] 관심 아이템 등록·수정 공통 폼 (UC4). 입력 검사와 서버 오류 표시 방식은 예제 AuthForm·GameForm을 따랐다.
import { useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ItemImage } from "@/components/ItemImage";
import { useItems } from "@/hooks/useItems";
import { discountPct, discountText, formatMeso, parseEok } from "@/lib/format";
import type { WatchInput } from "@/types/api";

/** 폼의 화면 값. 숫자도 입력 중에는 문자열로 둔다(빈칸을 허용하려고). */
interface FormValues {
  itemId: string;
  /** 목표가, 억 단위. 빈칸 = 목표가 없음 */
  maxPriceEok: string;
  minStarforce: string;
  minOptionPct: string;
  memo: string;
}

interface Props {
  /** 처음 값. 수정이면 기존 관심 아이템, 등록이면 비어 있거나 상세에서 온 아이템만 골라져 있음 */
  initial?: Partial<WatchInput>;
  submitLabel: string;
  pending: boolean;
  serverError?: string | null;
  onSubmit: (body: WatchInput) => void;
}

const MEMO_MAX = 200;
const EOK = 100_000_000;

/** 백엔드 검증(@NotNull, @PositiveOrZero, @Min/@Max, @Size)과 같은 규칙을 화면에서 먼저 검사한다 */
function validate(v: FormValues): Partial<Record<keyof FormValues, string>> {
  const e: Partial<Record<keyof FormValues, string>> = {};
  if (!v.itemId) e.itemId = "아이템을 고르세요.";
  if (v.maxPriceEok.trim() && parseEok(v.maxPriceEok) == null) e.maxPriceEok = "목표가는 0 이상의 숫자(억 단위)로 적으세요.";
  const star = Number(v.minStarforce || 0);
  if (!Number.isInteger(star) || star < 0 || star > 30) e.minStarforce = "최소 스타포스는 0~30 사이 정수입니다.";
  const pct = Number(v.minOptionPct || 0);
  if (!Number.isInteger(pct) || pct < 0 || pct > 100) e.minOptionPct = "최소 잠재 %는 0~100 사이 정수입니다.";
  if (v.memo.length > MEMO_MAX) e.memo = `메모는 ${MEMO_MAX}자 이하여야 합니다.`;
  return e;
}

/**
 * 아이템 선택(고른 아이템의 아이콘·시세 미리보기), 목표가(억 단위 → 메소로 바꿔 보냄),
 * 최소 스타포스, 최소 잠재 %, 메모.
 */
export function WatchForm({ initial, submitLabel, pending, serverError, onSubmit }: Props) {
  const { data: items, isPending: itemsLoading } = useItems(null, "");
  const [values, setValues] = useState<FormValues>({
    itemId: initial?.itemId ?? "",
    // 메소 → 억 단위 문자열. 예: 10000000000 → "100", 2500000000 → "25"
    maxPriceEok: initial?.maxPrice != null ? String(initial.maxPrice / EOK) : "",
    minStarforce: String(initial?.minStarforce ?? 0),
    minOptionPct: String(initial?.minOptionPct ?? 0),
    memo: initial?.memo ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const set = (key: keyof FormValues) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const selected = items?.find((i) => i.id === values.itemId);
  const maxPrice = parseEok(values.maxPriceEok);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({
      itemId: values.itemId,
      maxPrice,
      minStarforce: Number(values.minStarforce || 0),
      minOptionPct: Number(values.minOptionPct || 0),
      // 빈 메모는 null (백엔드도 공백만 있으면 null로 저장)
      memo: values.memo.trim() || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 md:grid-cols-[1fr_260px]">
      <div className="flex flex-col gap-4">
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}

        <Field id="itemId" label="아이템" error={errors.itemId}>
          <select
            id="itemId"
            value={values.itemId}
            onChange={set("itemId")}
            disabled={itemsLoading}
            aria-invalid={!!errors.itemId}
            className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          >
            <option value="">{itemsLoading ? "불러오는 중…" : "아이템을 고르세요"}</option>
            {items?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.category})
              </option>
            ))}
          </select>
        </Field>

        <Field id="maxPriceEok" label="목표가 (억 메소, 선택)" error={errors.maxPriceEok}
          hint={maxPrice != null ? `= ${formatMeso(maxPrice)} 이하면 추천` : "비우면 시세보다 싼 정도(할인율)로만 추천합니다."}>
          <Input id="maxPriceEok" inputMode="decimal" placeholder="예: 100" value={values.maxPriceEok}
            onChange={set("maxPriceEok")} aria-invalid={!!errors.maxPriceEok} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field id="minStarforce" label="최소 스타포스" error={errors.minStarforce}>
            <Input id="minStarforce" type="number" min={0} max={30} value={values.minStarforce}
              onChange={set("minStarforce")} aria-invalid={!!errors.minStarforce} />
          </Field>
          <Field id="minOptionPct" label="최소 잠재 %" error={errors.minOptionPct}>
            <Input id="minOptionPct" type="number" min={0} max={100} value={values.minOptionPct}
              onChange={set("minOptionPct")} aria-invalid={!!errors.minOptionPct} />
          </Field>
        </div>

        <Field id="memo" label="메모 (선택)" error={errors.memo} hint={`${values.memo.length}/${MEMO_MAX}`}>
          <Textarea id="memo" rows={3} placeholder="예: 본캐 펜던트" value={values.memo}
            onChange={set("memo")} aria-invalid={!!errors.memo} />
        </Field>

        <Button type="submit" size="lg" className="w-full sm:w-fit" disabled={pending}>
          {pending ? "저장 중..." : submitLabel}
        </Button>
      </div>

      {/* 고른 아이템 미리보기: 아이콘, 시세, 지금 최저가 */}
      <Card className="h-fit items-center gap-3 p-4 text-center md:sticky md:top-20">
        <div className="size-24 overflow-hidden rounded-xl border bg-muted/40 p-2">
          {selected ? (
            <ItemImage src={selected.image} alt={selected.name} />
          ) : (
            <div className="flex size-full items-center justify-center text-xs text-muted-foreground">아이템 미선택</div>
          )}
        </div>
        {selected && (
          <div className="flex w-full flex-col gap-1 text-sm">
            <p className="font-semibold">{selected.name}</p>
            <p className="text-muted-foreground">{selected.category}</p>
            <PreviewRow label="시세">{selected.marketPrice != null ? formatMeso(selected.marketPrice) : "체결 없음"}</PreviewRow>
            <PreviewRow label="지금 최저가">{selected.lowestPrice != null ? formatMeso(selected.lowestPrice) : "매물 없음"}</PreviewRow>
            {maxPrice != null && selected.marketPrice != null && (
              <p className="mt-1 text-xs text-muted-foreground">
                목표가는 {discountText(discountPct(maxPrice, selected.marketPrice) ?? 0)}
              </p>
            )}
          </div>
        )}
      </Card>
    </form>
  );
}

function Field({ id, label, error, hint, children }: {
  id: string; label: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function PreviewRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span>{children}</span>
    </div>
  );
}
