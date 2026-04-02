<?php

namespace App\Http\Controllers;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GatewayController extends Controller
{
    private Client $client;

    public function __construct()
    {
        $this->client = new Client([
            'timeout'         => 10,
            'connect_timeout' => 5,
            'http_errors'     => false, // Don't throw on 4xx/5xx
        ]);
    }

    public function proxyAuth(Request $request, string $path): JsonResponse
    {
        return $this->forward($request, env('AUTH_SERVICE_URL') . '/api/auth/' . $path);
    }

    public function proxyTasks(Request $request, string $path = ''): JsonResponse
    {
        $url = env('TASK_SERVICE_URL') . '/api/tasks';
        if ($path) {
            $url .= '/' . $path;
        }
        return $this->forward($request, $url);
    }

    public function proxyNotifications(Request $request, string $path = ''): JsonResponse
    {
        $url = env('NOTIFICATION_SERVICE_URL') . '/api/notifications';
        if ($path) {
            $url .= '/' . $path;
        }
        return $this->forward($request, $url);
    }

    /**
     * Forward the incoming HTTP request to a microservice.
     */
    protected function forward(Request $request, string $url): JsonResponse
    {
        try {
            $options = [
                'headers' => $this->buildHeaders($request),
                'query'   => $request->query(),
            ];

            // Forward body for non-GET methods
            if (!in_array($request->method(), ['GET', 'HEAD', 'DELETE'])) {
                if ($request->isJson()) {
                    $options['json'] = $request->json()->all();
                } elseif ($request->hasFile('image')) {
                    $options['multipart'] = $this->buildMultipart($request);
                } else {
                    $options['form_params'] = $request->all();
                }
            }

            $response = $this->client->request($request->method(), $url, $options);
            $body     = json_decode((string) $response->getBody(), true);
            $status   = $response->getStatusCode();

            return response()->json($body, $status);
        } catch (RequestException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service indisponible.',
                'error'   => $e->getMessage(),
            ], 503);
        }
    }

    /**
     * Build headers to forward (Authorization, Content-Type, Accept).
     */
    protected function buildHeaders(Request $request): array
    {
        $headers = [
            'Accept'       => 'application/json',
            'X-Forwarded-For' => $request->ip(),
        ];

        if ($request->hasHeader('Authorization')) {
            $headers['Authorization'] = $request->header('Authorization');
        }

        return $headers;
    }

    protected function buildMultipart(Request $request): array
    {
        $multipart = [];
        foreach ($request->all() as $key => $value) {
            $multipart[] = ['name' => $key, 'contents' => $value];
        }
        return $multipart;
    }
}
