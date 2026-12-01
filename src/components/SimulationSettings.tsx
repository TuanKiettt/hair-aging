import { cn } from '@/lib/utils';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError, FieldSet, FieldLegend } from '@/components/ui/field';
import { FACTORS } from '@/data/content';
import type { SimulationController } from '@/engine/types';
const factorSchema = z.object({ factors: z.array(z.string().refine((key) => FACTORS.some((factor) => factor.k === key), 'Tác nhân không hợp lệ')).max(FACTORS.length) });
const ageSchema = z.object({ age: z.number().min(0).max(100) });
type FactorValues = z.infer<typeof factorSchema>;
type AgeValues = z.infer<typeof ageSchema>;
type ControllerProp = { controller: SimulationController | null };
const GROUPS = ['Căng thẳng oxy hóa (tác nhân bên ngoài)', 'Tích tụ trên da đầu', 'Tác nhân bên trong'];

export function FactorSettings({ factors, controller }: ControllerProp & { factors: string[] }) {
  const form = useForm<FactorValues>({ resolver: zodResolver(factorSchema), defaultValues: { factors }, mode: 'onChange' });
  const key = factors.join('|');
  useEffect(() => { form.reset({ factors: key ? key.split('|') : [] }); }, [key, form]);
  const selected = form.watch('factors');
  const apply = (values: FactorValues) => controller?.setFactors(values.factors);
  const change = (keys: string[]) => { form.setValue('factors', keys, { shouldDirty: true, shouldValidate: true }); void form.handleSubmit(apply)(); };
  return <form onSubmit={form.handleSubmit(apply)} aria-label="Cấu hình tác nhân lão hóa">
    <FieldGroup className="factor-groups">{GROUPS.map((group, groupIndex) => <FieldSet key={group} className="factor-set"><FieldLegend className="grp">{group}</FieldLegend><FieldGroup className="stack">{FACTORS.filter((factor) => factor.g === groupIndex).map((factor) => <Field key={factor.k} orientation="horizontal" className={cn('row chip', selected.includes(factor.k) && 'on')} data-invalid={Boolean(form.formState.errors.factors)}><span className="dot" style={{ background: factor.c }} aria-hidden="true">{factor.n[0]}</span><div className="factor-copy"><FieldLabel htmlFor={`factor-${factor.k}`}><b>{factor.n}</b></FieldLabel><FieldDescription id={`factor-description-${factor.k}`}><small>{factor.d}</small></FieldDescription></div><Switch id={`factor-${factor.k}`} checked={selected.includes(factor.k)} disabled={!controller} aria-describedby={`factor-description-${factor.k}`} aria-invalid={Boolean(form.formState.errors.factors)} onCheckedChange={(checked) => change(checked ? [...selected, factor.k] : selected.filter((key) => key !== factor.k))} /></Field>)}</FieldGroup></FieldSet>)}<FieldError errors={[form.formState.errors.factors]} /></FieldGroup>
    <div className="meter"><div className="agehead"><span>Mức tác động cộng dồn</span><span>{Math.round(selected.length / FACTORS.length * 100)}%</span></div><div className="bar" role="meter" aria-label="Mức tác động cộng dồn" aria-valuenow={Math.round(selected.length / FACTORS.length * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${selected.length / FACTORS.length * 100}%` }} /></div></div>
    <div className="btns"><Button type="button" className="btn pri" disabled={!controller} onClick={() => change(FACTORS.map((factor) => factor.k))}>Bật tất cả</Button><Button type="button" variant="outline" className="btn" disabled={!controller} onClick={() => change([])}>Tắt tất cả</Button></div>
  </form>;
}

export function AgeControl({ value, controller }: ControllerProp & { value: number }) {
  const form = useForm<AgeValues>({ resolver: zodResolver(ageSchema), defaultValues: { age: value }, mode: 'onChange' });
  useEffect(() => { form.reset({ age: value }); }, [value, form]);
  return <form id="agebox" className="agebox" onSubmit={form.handleSubmit(({ age }) => controller?.setAging(age))}><Controller name="age" control={form.control} render={({ field, fieldState }) => <Field data-invalid={fieldState.invalid}><div className="agehead"><FieldLabel htmlFor="aging-slider">Mức độ lão hóa</FieldLabel><output>{Math.round(field.value)}%</output></div><div className="agerow"><span>Khỏe mạnh</span><Slider id="aging-slider" min={0} max={100} step={1} value={[field.value]} disabled={!controller} aria-label="Mức độ lão hóa" aria-invalid={fieldState.invalid} onValueChange={(values) => { field.onChange(values[0]); void form.handleSubmit(({ age }) => controller?.setAging(age))(); }} /><span>Lão hóa</span></div><FieldError errors={[fieldState.error]} /></Field>} /></form>;
}
