/**
 * @module domain/port/gateways/video-availability-gateway
 * @description 動画がいま誰でも見られる状態かを調べる Port (interface)。
 *
 * 実装: infra/youtube/fetch-video-availability-gateway.js
 *
 * @副作用 なし (typedef のみ)
 */

/**
 * - available:   公開されている
 * - unavailable: 非公開・削除などで開けない
 * - unknown:     通信エラーなどで判定できなかった
 *
 * @typedef {'available'|'unavailable'|'unknown'} VideoAvailability
 */

/**
 * @typedef {object} VideoAvailabilityGateway
 * @property {(urls: string[]) => Promise<Map<string, VideoAvailability>>} check - 動画URL → 状態
 */

export {};
