'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, QrCode, Wallet, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getPlan, type BillingCycle, type PlanId } from '@/lib/membership-data';

type Method = 'wechat' | 'alipay' | 'paypal' | 'card';

const METHODS: { id: Method; label: string; icon: React.ElementType }[] = [
  { id: 'wechat', label: '微信', icon: QrCode },
  { id: 'alipay', label: '支付宝', icon: QrCode },
  { id: 'paypal', label: 'PayPal', icon: Wallet },
  { id: 'card', label: '信用卡', icon: CreditCard },
];

function Field({
  label,
  id,
  ...props
}: { label: string; id: string } & React.ComponentProps<'input'>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <Input id={id} {...props} />
    </div>
  );
}

/** 结账页左侧：支付方式选择 + 账单表单。纯静态，提交跳假成功页。 */
export function CheckoutForm({ plan, cycle }: { plan: PlanId; cycle: BillingCycle }) {
  const router = useRouter();
  const [method, setMethod] = React.useState<Method>('wechat');
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [cardNumber, setCardNumber] = React.useState('');
  const [expiry, setExpiry] = React.useState('');
  const [cvc, setCvc] = React.useState('');

  const planObj = getPlan(plan);
  const total = cycle === 'monthly' ? planObj.monthlyPrice : planObj.yearlyPrice;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !name.trim()) {
      toast.error('请填写邮箱与姓名');
      return;
    }
    if (method === 'card' && (!cardNumber.trim() || !expiry.trim() || !cvc.trim())) {
      toast.error('请完整填写信用卡信息');
      return;
    }
    router.push(`/membership/success?plan=${plan}&cycle=${cycle}&method=${method}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>支付方式</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs value={method} onValueChange={(v) => setMethod(v as Method)}>
            <TabsList className="grid w-full grid-cols-4">
              {METHODS.map((m) => {
                const Icon = m.icon;
                return (
                  <TabsTrigger key={m.id} value={m.id} className="gap-1">
                    <Icon className="size-4" />
                    {m.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          {(method === 'wechat' || method === 'alipay') && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-8">
              <div className="flex size-32 items-center justify-center rounded-lg bg-card shadow-sm">
                <QrCode className="size-16 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground">
                请使用{method === 'wechat' ? '微信' : '支付宝'}扫描二维码完成支付
              </p>
            </div>
          )}

          {method === 'paypal' && (
            <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
              点击下方「确认支付」将跳转到 PayPal 完成登录授权（演示环境）
            </div>
          )}

          {method === 'card' && (
            <div className="space-y-4">
              <Field
                label="卡号"
                id="cardNumber"
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="有效期"
                  id="expiry"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                />
                <Field
                  label="CVC"
                  id="cvc"
                  inputMode="numeric"
                  placeholder="123"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="space-y-4 border-t border-border pt-6">
            <Field
              label="邮箱"
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              label="姓名"
              id="name"
              placeholder="张三"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full">
            确认支付 ¥{total}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3" />
            支付信息经 SSL 加密保护（演示页面，不会发生真实交易）
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
