package com.speedntension.game;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.View;
import android.webkit.JavascriptInterface;
import androidx.annotation.NonNull;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.OnUserEarnedRewardListener;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardItem;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.gms.games.GamesSignInClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "SpeedNTensionAds";
    private static final String PGS_TAG = "SpeedNTensionPGS";
    private static final int RC_LEADERBOARD_UI = 9004;
    private static final int RC_ACHIEVEMENT_UI = 9005;

    // Live production AdMob unit IDs
    private static final String LIVE_AD_UNIT_ID = "ca-app-pub-5776267944392683/8620193138";
    private static final String LIVE_REWARDED_AD_UNIT_ID = "ca-app-pub-5776267944392683/7428238224";

    private static final int DARK_BG_COLOR = Color.parseColor("#09061b");
    private static final int LIGHT_THEME_BG_COLOR = Color.parseColor("#f5f3ff");
    private int mCurrentBgColor = DARK_BG_COLOR;
    private boolean mIsLightTheme = false;

    private InterstitialAd mInterstitialAd;
    private boolean mIsLoadingAd = false;
    private boolean mShowWhenLoaded = false;
    private boolean mIsShowingInterstitial = false;
    private Runnable mInterstitialTimeoutRunnable;

    private RewardedAd mRewardedAd;
    private boolean mIsLoadingRewardedAd = false;
    private boolean mShowRewardedWhenLoaded = false;
    private boolean mIsShowingRewarded = false;
    private boolean mUserEarnedReward = false;
    private Runnable mRewardedTimeoutRunnable;

    // Track Activity foreground state so JS callbacks never fire into a paused WebView
    private boolean mIsActivityResumed = false;
    private Boolean mPendingRewardedDismissed = null;
    private boolean mPendingRewardedFailed = false;
    private Boolean mPendingInterstitialResult = null;

    private final Handler mHandler = new Handler(Looper.getMainLooper());
    private boolean mInterfaceAttached = false;
    private boolean mPlayGamesInitialized = false;
    private boolean mPlayGamesSignedIn = false;
    private long mLastAdDismissedAtMs = 0L;
    private static final long AD_COOLDOWN_MS = 2000L;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Enforce hardware acceleration and dark background before activity initialization
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
        getWindow().setBackgroundDrawable(new ColorDrawable(mCurrentBgColor));

        super.onCreate(savedInstanceState);

        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.KITKAT) {
            android.webkit.WebView.setWebContentsDebuggingEnabled(true);
        }

        setupSystemBarInsets();
        applyLightBackgrounds();

        // Initialize MobileAds on main UI thread as required by AdMob SDK
        try {
            MobileAds.initialize(this, initializationStatus -> {
                Log.d(TAG, "MobileAds initialized successfully");
                loadInterstitialAd();
                loadRewardedAd();
            });
        } catch (Exception e) {
            Log.e(TAG, "Error initializing MobileAds", e);
        }

        // Initialize Google Play Games Services v2 when real project ID is configured in games-ids.xml
        initPlayGamesServices();
    }

    @Override
    public void onResume() {
        super.onResume();
        mIsActivityResumed = true;
        applyLightBackgrounds();

        // Flush any ad completion callbacks that arrived right before Activity resumed
        flushPendingAdCallbacks();

        if (mInterstitialAd == null && !mIsLoadingAd && !mIsShowingInterstitial) {
            loadInterstitialAd();
        }
        if (mRewardedAd == null && !mIsLoadingRewardedAd && !mIsShowingRewarded) {
            loadRewardedAd();
        }
    }

    @Override
    public void onPause() {
        mIsActivityResumed = false;
        super.onPause();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applyLightBackgrounds();
            flushPendingAdCallbacks();
        }
    }

    private void setupSystemBarInsets() {
        View content = findViewById(android.R.id.content);
        if (content != null) {
            ViewCompat.setOnApplyWindowInsetsListener(content, (view, windowInsets) -> {
                Insets bars = windowInsets.getInsets(
                    WindowInsetsCompat.Type.systemBars()
                        | WindowInsetsCompat.Type.displayCutout()
                        | WindowInsetsCompat.Type.ime()
                );
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                view.setBackgroundColor(mCurrentBgColor);
                return WindowInsetsCompat.CONSUMED;
            });
            ViewCompat.requestApplyInsets(content);
        }
        applySystemBarAppearance();
    }

    @SuppressWarnings("deprecation")
    private void applySystemBarAppearance() {
        try {
            getWindow().setStatusBarColor(mCurrentBgColor);
            getWindow().setNavigationBarColor(mCurrentBgColor);
            if (getWindow().getDecorView() != null) {
                WindowInsetsControllerCompat controller =
                    WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
                if (controller != null) {
                    controller.setAppearanceLightStatusBars(mIsLightTheme);
                    controller.setAppearanceLightNavigationBars(mIsLightTheme);
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Unable to update system bar appearance", e);
        }
    }

    @JavascriptInterface
    public void setSystemBarTheme(final boolean isLight) {
        runOnUiThread(() -> {
            mIsLightTheme = isLight;
            mCurrentBgColor = isLight ? LIGHT_THEME_BG_COLOR : DARK_BG_COLOR;
            applyLightBackgrounds();
            applySystemBarAppearance();
        });
    }

    private void applyLightBackgrounds() {
        getWindow().setBackgroundDrawable(new ColorDrawable(mCurrentBgColor));
        if (getWindow().getDecorView() != null) {
            getWindow().getDecorView().setBackgroundColor(mCurrentBgColor);
        }

        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(mCurrentBgColor);
        }

        if (bridge != null && bridge.getWebView() != null) {
            bridge.getWebView().setBackgroundColor(mCurrentBgColor);
            bridge.getWebView().setOverScrollMode(View.OVER_SCROLL_NEVER);
            bridge.getWebView().setVerticalScrollBarEnabled(false);
            bridge.getWebView().setHorizontalScrollBarEnabled(false);
            if (bridge.getWebView().getParent() instanceof View) {
                ((View) bridge.getWebView().getParent()).setBackgroundColor(mCurrentBgColor);
            }
            if (!mInterfaceAttached) {
                mInterfaceAttached = true;
                bridge.getWebView().addJavascriptInterface(this, "Android");
                bridge.getWebView().addJavascriptInterface(this, "AndroidInterface");
                bridge.getWebView().addJavascriptInterface(this, "AdMobBridge");
            }
        }
    }

    private void cancelInterstitialTimeout() {
        if (mInterstitialTimeoutRunnable != null) {
            mHandler.removeCallbacks(mInterstitialTimeoutRunnable);
            mInterstitialTimeoutRunnable = null;
        }
    }

    private void cancelRewardedTimeout() {
        if (mRewardedTimeoutRunnable != null) {
            mHandler.removeCallbacks(mRewardedTimeoutRunnable);
            mRewardedTimeoutRunnable = null;
        }
    }

    private void flushPendingAdCallbacks() {
        if (mPendingRewardedDismissed != null) {
            final boolean earned = mPendingRewardedDismissed;
            mPendingRewardedDismissed = null;
            dispatchRewardedDismissedJs(earned);
        }
        if (mPendingRewardedFailed) {
            mPendingRewardedFailed = false;
            dispatchRewardedFailedJs();
        }
        if (mPendingInterstitialResult != null) {
            final boolean shown = mPendingInterstitialResult;
            mPendingInterstitialResult = null;
            dispatchInterstitialResultJs(shown);
        }
    }

    private void loadInterstitialAd() {
        if (mIsLoadingAd || mInterstitialAd != null) {
            return;
        }

        mIsLoadingAd = true;
        Log.d(TAG, "Loading live interstitial ad: " + LIVE_AD_UNIT_ID);

        AdRequest adRequest = new AdRequest.Builder().build();
        InterstitialAd.load(
            this,
            LIVE_AD_UNIT_ID,
            adRequest,
            new InterstitialAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull InterstitialAd interstitialAd) {
                    mInterstitialAd = interstitialAd;
                    mIsLoadingAd = false;
                    Log.d(TAG, "Live interstitial ad loaded successfully and ready");

                    mInterstitialAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override
                        public void onAdDismissedFullScreenContent() {
                            Log.d(TAG, "Interstitial Ad dismissed by player");
                            mIsShowingInterstitial = false;
                            mShowWhenLoaded = false;
                            mLastAdDismissedAtMs = SystemClock.elapsedRealtime();
                            cancelInterstitialTimeout();
                            mInterstitialAd = null;
                            notifyAdResult(true);
                            mHandler.postDelayed(() -> loadInterstitialAd(), 1500);
                        }

                        @Override
                        public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                            Log.e(TAG, "Interstitial Ad failed to show: " + adError.getMessage());
                            mIsShowingInterstitial = false;
                            mShowWhenLoaded = false;
                            cancelInterstitialTimeout();
                            mInterstitialAd = null;
                            notifyAdResult(false);
                            mHandler.postDelayed(() -> loadInterstitialAd(), 1500);
                        }
                    });

                    // Only show if explicitly waiting and no ad is currently showing
                    if (mShowWhenLoaded && !mIsShowingInterstitial && !mIsShowingRewarded) {
                        mShowWhenLoaded = false;
                        cancelInterstitialTimeout();
                        runOnUiThread(() -> displayLoadedInterstitialAd());
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    mIsLoadingAd = false;
                    mInterstitialAd = null;
                    Log.w(TAG, "Live interstitial ad failed to load: Code " + loadAdError.getCode() + " (" + loadAdError.getMessage() + ")");

                    if (mShowWhenLoaded) {
                        mShowWhenLoaded = false;
                        cancelInterstitialTimeout();
                        notifyAdResult(false);
                    }

                    // Retry preloading after 15 seconds if idle
                    mHandler.postDelayed(() -> {
                        if (mInterstitialAd == null && !mIsLoadingAd && !mIsShowingInterstitial) {
                            loadInterstitialAd();
                        }
                    }, 15000);
                }
            }
        );
    }

    private void displayLoadedInterstitialAd() {
        if (mIsShowingInterstitial || mIsShowingRewarded) {
            Log.d(TAG, "Skipping interstitial show: another fullscreen ad is already active");
            return;
        }
        if (mInterstitialAd == null) {
            notifyAdResult(false);
            return;
        }

        final InterstitialAd adToShow = mInterstitialAd;
        mInterstitialAd = null;
        mShowWhenLoaded = false;
        cancelInterstitialTimeout();
        mIsShowingInterstitial = true;

        try {
            adToShow.show(MainActivity.this);
        } catch (Exception e) {
            Log.e(TAG, "Exception while showing interstitial ad", e);
            mIsShowingInterstitial = false;
            notifyAdResult(false);
            mHandler.postDelayed(() -> loadInterstitialAd(), 1500);
        }
    }

    @JavascriptInterface
    public void preloadInterstitial() {
        runOnUiThread(() -> {
            if (mInterstitialAd == null && !mIsLoadingAd && !mIsShowingInterstitial) {
                Log.d(TAG, "Preload requested by game bridge");
                loadInterstitialAd();
            }
        });
    }

    @JavascriptInterface
    public void showInterstitial() {
        runOnUiThread(() -> {
            if (mIsShowingInterstitial || mIsShowingRewarded) {
                Log.d(TAG, "Ignoring showInterstitial: an ad is already showing");
                return;
            }
            if (SystemClock.elapsedRealtime() - mLastAdDismissedAtMs < AD_COOLDOWN_MS) {
                Log.d(TAG, "Ignoring showInterstitial: post-ad cooldown active");
                notifyAdResult(false);
                return;
            }
            Log.d(TAG, "Displaying Interstitial Ad requested by game");

            if (mInterstitialAd != null) {
                Log.d(TAG, "Displaying ready Interstitial Ad");
                displayLoadedInterstitialAd();
            } else {
                Log.d(TAG, "Interstitial Ad not ready yet; requesting load...");
                mShowWhenLoaded = true;
                loadInterstitialAd();

                cancelInterstitialTimeout();
                mInterstitialTimeoutRunnable = () -> {
                    if (mShowWhenLoaded) {
                        Log.w(TAG, "Ad load timeout reached; proceeding without ad");
                        mShowWhenLoaded = false;
                        mInterstitialTimeoutRunnable = null;
                        notifyAdResult(false);
                    }
                };
                mHandler.postDelayed(mInterstitialTimeoutRunnable, 3500);
            }
        });
    }

    @JavascriptInterface
    public void showAd() {
        showInterstitial();
    }

    @JavascriptInterface
    public boolean isAdLoaded() {
        return mInterstitialAd != null;
    }

    private void notifyAdResult(final boolean shown) {
        runOnUiThread(() -> {
            if (mIsActivityResumed) {
                dispatchInterstitialResultJs(shown);
            } else {
                mPendingInterstitialResult = shown;
                mHandler.postDelayed(this::flushPendingAdCallbacks, 250);
            }
        });
    }

    private void dispatchInterstitialResultJs(final boolean shown) {
        applyLightBackgrounds();
        if (bridge != null && bridge.getWebView() != null) {
            String js = shown
                ? "if (typeof window.onNativeAdClosed === 'function') { window.onNativeAdClosed(true); } " +
                  "if (typeof window.onAdClosed === 'function') { window.onAdClosed(true); } " +
                  "if (typeof window.onInterstitialDismissed === 'function') { window.onInterstitialDismissed(true); } " +
                  "window.dispatchEvent(new CustomEvent('adClosed', { detail: { shown: true } }));"
                : "if (typeof window.onNativeAdClosed === 'function') { window.onNativeAdClosed(false); } " +
                  "if (typeof window.onAdClosed === 'function') { window.onAdClosed(false); } " +
                  "if (typeof window.onAdFailed === 'function') { window.onAdFailed(); } " +
                  "if (typeof window.onInterstitialFailed === 'function') { window.onInterstitialFailed(); } " +
                  "window.dispatchEvent(new CustomEvent('adClosed', { detail: { shown: false } }));";
            bridge.getWebView().evaluateJavascript(js, null);
        }
    }

    private void loadRewardedAd() {
        if (mIsLoadingRewardedAd || mRewardedAd != null) {
            return;
        }

        mIsLoadingRewardedAd = true;
        Log.d(TAG, "Loading live rewarded ad: " + LIVE_REWARDED_AD_UNIT_ID);

        AdRequest adRequest = new AdRequest.Builder().build();
        RewardedAd.load(
            this,
            LIVE_REWARDED_AD_UNIT_ID,
            adRequest,
            new RewardedAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedAd rewardedAd) {
                    mRewardedAd = rewardedAd;
                    mIsLoadingRewardedAd = false;
                    Log.d(TAG, "Live rewarded ad loaded successfully and ready");

                    mRewardedAd.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override
                        public void onAdShowedFullScreenContent() {
                            Log.d(TAG, "Rewarded Ad showed fullscreen content");
                        }

                        @Override
                        public void onAdDismissedFullScreenContent() {
                            final boolean earned = mUserEarnedReward;
                            Log.d(TAG, "Rewarded Ad dismissed by player (earned=" + earned + ")");
                            mIsShowingRewarded = false;
                            mShowRewardedWhenLoaded = false;
                            mLastAdDismissedAtMs = SystemClock.elapsedRealtime();
                            cancelRewardedTimeout();
                            mRewardedAd = null;
                            mUserEarnedReward = false;
                            notifyRewardedAdDismissed(earned);
                            // Delay next preload slightly so it never interferes with resuming gameplay
                            mHandler.postDelayed(() -> loadRewardedAd(), 1500);
                        }

                        @Override
                        public void onAdFailedToShowFullScreenContent(@NonNull AdError adError) {
                            Log.e(TAG, "Rewarded Ad failed to show: " + adError.getMessage());
                            mIsShowingRewarded = false;
                            mShowRewardedWhenLoaded = false;
                            cancelRewardedTimeout();
                            mRewardedAd = null;
                            mUserEarnedReward = false;
                            notifyRewardedAdFailed();
                            mHandler.postDelayed(() -> loadRewardedAd(), 1500);
                        }
                    });

                    // Only auto-display if player is actively waiting AND no ad is already showing
                    if (mShowRewardedWhenLoaded && !mIsShowingRewarded && !mIsShowingInterstitial) {
                        mShowRewardedWhenLoaded = false;
                        cancelRewardedTimeout();
                        runOnUiThread(() -> displayLoadedRewardedAd());
                    }
                }

                @Override
                public void onAdFailedToLoad(@NonNull LoadAdError loadAdError) {
                    mIsLoadingRewardedAd = false;
                    mRewardedAd = null;
                    Log.w(TAG, "Live rewarded ad failed to load: Code " + loadAdError.getCode() + " (" + loadAdError.getMessage() + ")");

                    if (mShowRewardedWhenLoaded) {
                        mShowRewardedWhenLoaded = false;
                        cancelRewardedTimeout();
                        notifyRewardedAdFailed();
                    }

                    // Retry preloading after 15 seconds if idle
                    mHandler.postDelayed(() -> {
                        if (mRewardedAd == null && !mIsLoadingRewardedAd && !mIsShowingRewarded) {
                            loadRewardedAd();
                        }
                    }, 15000);
                }
            }
        );
    }

    private void displayLoadedRewardedAd() {
        if (mIsShowingRewarded || mIsShowingInterstitial) {
            Log.d(TAG, "Skipping rewarded show: another fullscreen ad is already active");
            return;
        }
        if (mRewardedAd == null) {
            notifyRewardedAdFailed();
            return;
        }

        // Clear reference BEFORE showing so the same ad object can never be shown twice
        final RewardedAd adToShow = mRewardedAd;
        mRewardedAd = null;
        mShowRewardedWhenLoaded = false;
        cancelRewardedTimeout();
        mIsShowingRewarded = true;
        mUserEarnedReward = false;

        try {
            adToShow.show(MainActivity.this, new OnUserEarnedRewardListener() {
                @Override
                public void onUserEarnedReward(@NonNull RewardItem rewardItem) {
                    int rewardAmount = rewardItem.getAmount();
                    String rewardType = rewardItem.getType();
                    Log.d(TAG, "User earned reward: " + rewardAmount + " " + rewardType);
                    mUserEarnedReward = true;
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "Exception while showing rewarded ad", e);
            mIsShowingRewarded = false;
            mUserEarnedReward = false;
            notifyRewardedAdFailed();
            mHandler.postDelayed(() -> loadRewardedAd(), 1500);
        }
    }

    @JavascriptInterface
    public void preloadRewardedAd() {
        runOnUiThread(() -> {
            if (mRewardedAd == null && !mIsLoadingRewardedAd && !mIsShowingRewarded) {
                Log.d(TAG, "Rewarded preload requested by game bridge");
                loadRewardedAd();
            }
        });
    }

    @JavascriptInterface
    public void preloadRewarded() {
        preloadRewardedAd();
    }

    @JavascriptInterface
    public void showRewardedAd() {
        runOnUiThread(() -> {
            if (mIsShowingRewarded || mIsShowingInterstitial) {
                Log.d(TAG, "Ignoring showRewardedAd: an ad is already showing");
                return;
            }
            if (SystemClock.elapsedRealtime() - mLastAdDismissedAtMs < AD_COOLDOWN_MS) {
                Log.d(TAG, "Ignoring showRewardedAd: post-ad cooldown active");
                notifyRewardedAdFailed();
                return;
            }
            Log.d(TAG, "Displaying Rewarded Ad requested by game");

            if (mRewardedAd != null) {
                Log.d(TAG, "Displaying ready Rewarded Ad");
                displayLoadedRewardedAd();
            } else {
                Log.d(TAG, "Rewarded Ad not ready yet; requesting load...");
                mShowRewardedWhenLoaded = true;
                loadRewardedAd();

                // Cancel any prior timeout before setting a fresh 8-second wait
                cancelRewardedTimeout();
                mRewardedTimeoutRunnable = () -> {
                    if (mShowRewardedWhenLoaded) {
                        Log.w(TAG, "Rewarded Ad load timeout reached");
                        mShowRewardedWhenLoaded = false;
                        mRewardedTimeoutRunnable = null;
                        notifyRewardedAdFailed();
                    }
                };
                mHandler.postDelayed(mRewardedTimeoutRunnable, 8000);
            }
        });
    }

    @JavascriptInterface
    public void showRewarded() {
        showRewardedAd();
    }

    @JavascriptInterface
    public boolean isRewardedAdLoaded() {
        return mRewardedAd != null;
    }

    private void notifyRewardedAdDismissed(final boolean rewarded) {
        runOnUiThread(() -> {
            if (mIsActivityResumed) {
                dispatchRewardedDismissedJs(rewarded);
            } else {
                mPendingRewardedDismissed = rewarded;
                mHandler.postDelayed(this::flushPendingAdCallbacks, 250);
            }
        });
    }

    private void dispatchRewardedDismissedJs(final boolean rewarded) {
        applyLightBackgrounds();
        if (bridge != null && bridge.getWebView() != null) {
            String js = rewarded
                ? "if (typeof window.onRewardedAdDismissed === 'function') { window.onRewardedAdDismissed(true); } " +
                  "else if (typeof window.onRewardedAdCompleted === 'function') { window.onRewardedAdCompleted(true); } " +
                  "window.dispatchEvent(new CustomEvent('rewardedAdDismissed', { detail: { rewarded: true } }));"
                : "if (typeof window.onRewardedAdDismissed === 'function') { window.onRewardedAdDismissed(false); } " +
                  "window.dispatchEvent(new CustomEvent('rewardedAdDismissed', { detail: { rewarded: false } }));";
            bridge.getWebView().evaluateJavascript(js, null);
        }
    }

    private void notifyRewardedAdFailed() {
        runOnUiThread(() -> {
            if (mIsActivityResumed) {
                dispatchRewardedFailedJs();
            } else {
                mPendingRewardedFailed = true;
                mHandler.postDelayed(this::flushPendingAdCallbacks, 250);
            }
        });
    }

    private void dispatchRewardedFailedJs() {
        applyLightBackgrounds();
        if (bridge != null && bridge.getWebView() != null) {
            String js =
                "if (typeof window.onRewardedAdFailed === 'function') { window.onRewardedAdFailed(); } " +
                "window.dispatchEvent(new CustomEvent('rewardedAdFailed', { detail: { reason: 'unavailable' } }));";
            bridge.getWebView().evaluateJavascript(js, null);
        }
    }

    // =========================================================================
    // Google Play Games Services v2 (Free Global Leaderboards & Achievements)
    // =========================================================================

    private boolean isPlayGamesConfigured() {
        try {
            String projectId = getString(R.string.game_services_project_id).trim();
            return !projectId.isEmpty() && !"000000000000".equals(projectId) && projectId.matches("\\d+");
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isValidPlayGamesId(String id) {
        return id != null && !id.trim().isEmpty() && !id.startsWith("REPLACE_WITH_");
    }

    private void initPlayGamesServices() {
        if (!isPlayGamesConfigured()) {
            Log.d(PGS_TAG, "Play Games Services skipped: set game_services_project_id in res/values/games-ids.xml");
            return;
        }
        try {
            PlayGamesSdk.initialize(this);
            mPlayGamesInitialized = true;
            GamesSignInClient signInClient = PlayGames.getGamesSignInClient(this);
            signInClient.isAuthenticated().addOnCompleteListener(task -> {
                mPlayGamesSignedIn = task.isSuccessful()
                    && task.getResult() != null
                    && task.getResult().isAuthenticated();
                Log.d(PGS_TAG, "Play Games silent auth status: " + mPlayGamesSignedIn);
            });
        } catch (Exception e) {
            Log.e(PGS_TAG, "Error initializing Play Games Services", e);
        }
    }

    private String resolveLeaderboardId(String boardType) {
        try {
            if ("daily".equals(boardType)) {
                String dailyId = getString(R.string.leaderboard_daily_challenge).trim();
                if (isValidPlayGamesId(dailyId)) {
                    return dailyId;
                }
            }
            String highId = getString(R.string.leaderboard_high_scores).trim();
            return isValidPlayGamesId(highId) ? highId : null;
        } catch (Exception e) {
            return null;
        }
    }

    private String resolveAchievementId(String achievementKey) {
        if (achievementKey == null) return null;
        try {
            int resId = 0;
            switch (achievementKey) {
                case "clear_10":
                    resId = R.string.achievement_clear_10;
                    break;
                case "clear_25":
                    resId = R.string.achievement_clear_25;
                    break;
                case "clear_50":
                    resId = R.string.achievement_clear_50;
                    break;
                case "clear_100":
                    resId = R.string.achievement_clear_100;
                    break;
                case "streak_10":
                    resId = R.string.achievement_streak_10;
                    break;
                case "streak_25":
                    resId = R.string.achievement_streak_25;
                    break;
                case "runs_10":
                    resId = R.string.achievement_runs_10;
                    break;
                case "daily_1":
                    resId = R.string.achievement_daily_1;
                    break;
                default:
                    return null;
            }
            String id = getString(resId).trim();
            return isValidPlayGamesId(id) ? id : null;
        } catch (Exception e) {
            return null;
        }
    }

    private void ensurePlayGamesSignedIn(Runnable onSignedIn) {
        if (!mPlayGamesInitialized) {
            initPlayGamesServices();
        }
        if (!mPlayGamesInitialized) {
            return;
        }
        GamesSignInClient signInClient = PlayGames.getGamesSignInClient(this);
        signInClient.isAuthenticated().addOnCompleteListener(authTask -> {
            boolean authenticated = authTask.isSuccessful()
                && authTask.getResult() != null
                && authTask.getResult().isAuthenticated();
            if (authenticated) {
                mPlayGamesSignedIn = true;
                onSignedIn.run();
            } else {
                signInClient.signIn().addOnCompleteListener(signInTask -> {
                    boolean signedIn = signInTask.isSuccessful()
                        && signInTask.getResult() != null
                        && signInTask.getResult().isAuthenticated();
                    mPlayGamesSignedIn = signedIn;
                    if (signedIn) {
                        onSignedIn.run();
                    } else {
                        Log.w(PGS_TAG, "Play Games sign-in declined or unavailable");
                    }
                });
            }
        });
    }

    @JavascriptInterface
    public boolean isPlayGamesAvailable() {
        return isPlayGamesConfigured();
    }

    @JavascriptInterface
    public void signInPlayGames() {
        runOnUiThread(() -> {
            if (!isPlayGamesConfigured()) return;
            ensurePlayGamesSignedIn(() -> Log.d(PGS_TAG, "Play Games signed in"));
        });
    }

    @JavascriptInterface
    public void submitLeaderboardScore(final String boardType, final long score) {
        if (score <= 0) return;
        runOnUiThread(() -> {
            if (!isPlayGamesConfigured()) return;
            final String leaderboardId = resolveLeaderboardId(boardType);
            if (!isValidPlayGamesId(leaderboardId)) return;

            if (mPlayGamesSignedIn) {
                try {
                    PlayGames.getLeaderboardsClient(MainActivity.this).submitScore(leaderboardId, score);
                    Log.d(PGS_TAG, "Submitted score " + score + " to " + boardType);
                } catch (Exception e) {
                    Log.e(PGS_TAG, "Failed to submit leaderboard score", e);
                }
            } else {
                // Silent check before submitting so we never interrupt gameplay with a login popup
                PlayGames.getGamesSignInClient(MainActivity.this).isAuthenticated().addOnCompleteListener(task -> {
                    boolean auth = task.isSuccessful()
                        && task.getResult() != null
                        && task.getResult().isAuthenticated();
                    mPlayGamesSignedIn = auth;
                    if (auth) {
                        try {
                            PlayGames.getLeaderboardsClient(MainActivity.this).submitScore(leaderboardId, score);
                            Log.d(PGS_TAG, "Submitted score " + score + " to " + boardType);
                        } catch (Exception e) {
                            Log.e(PGS_TAG, "Failed to submit leaderboard score", e);
                        }
                    }
                });
            }
        });
    }

    @JavascriptInterface
    public void showLeaderboard(final String boardType) {
        runOnUiThread(() -> {
            if (!isPlayGamesConfigured()) {
                Log.w(PGS_TAG, "Cannot open leaderboard: games-ids.xml not configured yet");
                return;
            }
            ensurePlayGamesSignedIn(() -> {
                try {
                    final String leaderboardId = resolveLeaderboardId(boardType);
                    if (isValidPlayGamesId(leaderboardId)) {
                        PlayGames.getLeaderboardsClient(MainActivity.this)
                            .getLeaderboardIntent(leaderboardId)
                            .addOnSuccessListener(intent -> startActivityForResult(intent, RC_LEADERBOARD_UI))
                            .addOnFailureListener(e -> Log.e(PGS_TAG, "Error getting leaderboard intent", e));
                    } else {
                        PlayGames.getLeaderboardsClient(MainActivity.this)
                            .getAllLeaderboardsIntent()
                            .addOnSuccessListener(intent -> startActivityForResult(intent, RC_LEADERBOARD_UI))
                            .addOnFailureListener(e -> Log.e(PGS_TAG, "Error getting all leaderboards intent", e));
                    }
                } catch (Exception e) {
                    Log.e(PGS_TAG, "Exception opening Play Games leaderboard", e);
                }
            });
        });
    }

    @JavascriptInterface
    public void unlockPlayGamesAchievement(final String achievementKey) {
        runOnUiThread(() -> {
            if (!isPlayGamesConfigured()) return;
            final String achievementId = resolveAchievementId(achievementKey);
            if (!isValidPlayGamesId(achievementId)) return;

            if (mPlayGamesSignedIn) {
                try {
                    PlayGames.getAchievementsClient(MainActivity.this).unlock(achievementId);
                } catch (Exception e) {
                    Log.e(PGS_TAG, "Failed to unlock achievement", e);
                }
            }
        });
    }

    @JavascriptInterface
    public void showPlayGamesAchievements() {
        runOnUiThread(() -> {
            if (!isPlayGamesConfigured()) return;
            ensurePlayGamesSignedIn(() -> {
                try {
                    PlayGames.getAchievementsClient(MainActivity.this)
                        .getAchievementsIntent()
                        .addOnSuccessListener(intent -> startActivityForResult(intent, RC_ACHIEVEMENT_UI))
                        .addOnFailureListener(e -> Log.e(PGS_TAG, "Error getting achievements intent", e));
                } catch (Exception e) {
                    Log.e(PGS_TAG, "Exception opening Play Games achievements", e);
                }
            });
        });
    }
}
