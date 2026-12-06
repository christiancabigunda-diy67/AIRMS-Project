<?php

namespace App\Services;

use App\Models\Order;
use App\Models\SmsLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class SmsService
{
    public function buildMessage(Order $order, string $trigger): string
    {
        $payment = $order->payment_method === 'gcash' ? 'GCash' : 'Cash';
        $total = sprintf('PHP %.0f (%s)', $order->total_price, $payment);

        return match ($trigger) {
            'pending' => "AquaServ: Order {$order->tracking_id} received - {$order->quantity} x {$order->container_size}, {$total}. Track it anytime with this ID.",
            'ready_for_pickup' => "AquaServ: Order {$order->tracking_id} is READY FOR PICKUP. {$total}. Please bring your container.",
            'out_for_delivery' => "AquaServ: Order {$order->tracking_id} is OUT FOR DELIVERY. {$total}. Please have payment ready.",
            'recovery' => "AquaServ: Your active tracking ID is {$order->tracking_id} (Status: {$order->status}).",
            default => "AquaServ: Order {$order->tracking_id} status updated to {$trigger}.",
        };
    }

    public function sendForOrder(Order $order, string $trigger): SmsLog
    {
        $log = SmsLog::create([
            'order_id' => $order->order_id,
            'contact_number' => $order->customer_contact_number,
            'trigger_status' => $trigger,
            'message' => $this->buildMessage($order, $trigger),
            'delivery_status' => 'queued',
            'attempts' => 0,
        ]);

        return $this->dispatch($log);
    }

    public function dispatch(SmsLog $log): SmsLog
    {
        if ($log->delivery_status === 'sent' || $log->attempts >= 5) {
            return $log;
        }

        $log->attempts += 1;
        $driver = config('services.sms.driver', 'log');

        try {
            if ($driver === 'semaphore') {
                $response = Http::asForm()->post('https://api.semaphore.co/api/v4/messages', [
                    'apikey' => config('services.sms.semaphore.api_key'),
                    'number' => $log->contact_number,
                    'message' => $log->message,
                    'sendername' => config('services.sms.semaphore.sender_name', 'AquaServ'),
                ]);
                if (! $response->successful()) {
                    throw new \RuntimeException('Semaphore error: '.$response->status());
                }
            } elseif ($driver === 'twilio') {
                $sid = config('services.sms.twilio.sid');
                $token = config('services.sms.twilio.token');
                $response = Http::withBasicAuth($sid, $token)
                    ->asForm()
                    ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                        'From' => config('services.sms.twilio.from'),
                        'To' => preg_replace('/^0/', '+63', $log->contact_number),
                        'Body' => $log->message,
                    ]);
                if (! $response->successful()) {
                    throw new \RuntimeException('Twilio error: '.$response->status());
                }
            } else {
                Log::info("[AIRMS SMS:{$log->trigger_status}] {$log->contact_number} -> {$log->message}");
            }

            $log->delivery_status = 'sent';
            $log->sent_at = now();
            $log->error_message = null;
        } catch (Throwable $e) {
            $log->delivery_status = 'failed';
            $log->error_message = mb_substr($e->getMessage(), 0, 255);
        }

        $log->save();

        return $log;
    }
}
