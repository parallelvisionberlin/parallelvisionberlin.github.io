-- SpicyAPI video upscale retail release. Mirrors complete current 0067
-- customer trigger including Reference/Transform and conservative Extend.
-- Adds exact source-second retail when provider temporarily reserves 60s.
-- Install before deploying its Worker route; does not rewrite any past ledgers.
DROP TRIGGER IF EXISTS lab_charge_job;
CREATE TRIGGER lab_charge_job AFTER INSERT ON jobs
WHEN NEW.state <> 'draft' AND NEW.estimate_microusd > 0
 AND EXISTS(SELECT 1 FROM lab_customers WHERE id=NEW.owner_id)
BEGIN
  INSERT INTO lab_credit_entries(id,customer_id,delta_credits,kind,reference,created_at)
  VALUES('generation:'||NEW.id,NEW.owner_id,
    -CASE
      WHEN json_extract(NEW.params,'$.type')='image'
       AND json_extract(NEW.params,'$.provider')='fal'
       AND json_extract(NEW.params,'$.mode')='upscale'
       AND json_extract(NEW.params,'$.upscaleEngine')='seedvr2'
       AND json_extract(NEW.params,'$.model')='fal-ai/seedvr/upscale/image'
       AND json_type(NEW.params,'$.scale')='integer'
       AND json_extract(NEW.params,'$.scale') IN (2,4)
      THEN CASE json_extract(NEW.params,'$.scale') WHEN 2 THEN 10 ELSE 18 END
      -- SpicyAPI video upscaler customer retail: verified original MP4 seconds,
      -- never the supplier's temporary maximum 60-second wallet hold.
      WHEN json_extract(NEW.params,'$.type')='video'
       AND json_extract(NEW.params,'$.provider')='spicy'
       AND json_extract(NEW.params,'$.engine')='video-upscale'
       AND json_extract(NEW.params,'$.mode')='upscale'
       AND json_extract(NEW.params,'$.videoUpscaleEngine')='spicy'
       AND json_extract(NEW.params,'$.model')='spicyapi/video-upscaler-v1/upscale'
       AND json_extract(NEW.params,'$.spicyUpscaleFixedPriceVersion')='source-seconds-v1'
       AND json_extract(NEW.params,'$.resolution') IN ('720p','1080p','2k','4k')
       AND json_type(NEW.params,'$.spicyUpscaleBillableSeconds')='integer'
       AND json_extract(NEW.params,'$.spicyUpscaleBillableSeconds') BETWEEN 3 AND 60
      THEN MAX(7,CAST((
        json_extract(NEW.params,'$.spicyUpscaleBillableSeconds') *
        CASE WHEN json_extract(NEW.params,'$.resolution') IN ('720p','1080p')
          THEN 6000 WHEN json_extract(NEW.params,'$.resolution')='2k'
          THEN 12000 ELSE 24000 END * 460 + 999999
      ) / 1000000 AS INTEGER))
      WHEN json_extract(NEW.params,'$.type')='image'
       AND json_extract(NEW.params,'$.provider')='gemini'
       AND json_extract(NEW.params,'$.engine')='gemini21'
       AND json_extract(NEW.params,'$.model')='gemini-nano-banana-2.1'
       AND json_extract(NEW.params,'$.processing')='normal'
       AND json_extract(NEW.params,'$.resolution') IN ('1k','2k','4k')
      THEN CASE json_extract(NEW.params,'$.resolution')
        WHEN '1k' THEN 8 WHEN '2k' THEN 10 ELSE 20 END
      WHEN json_extract(NEW.params,'$.provider')='higgsfield'
       AND json_extract(NEW.params,'$.mode')='soul-id-training'
       AND json_extract(NEW.params,'$.model')='soul-id'
      THEN 400
      WHEN json_extract(NEW.params,'$.type')='image'
       AND json_extract(NEW.params,'$.provider')='spicy'
       AND json_extract(NEW.params,'$.mode')='image'
      THEN CAST((MAX(7,CAST((NEW.estimate_microusd * 460 + 999999) / 1000000 AS INTEGER)) + 4) / 5 AS INTEGER) * 5
      -- Customer reference-video retail: real video seconds + output seconds,
      -- NOT SpicyAPI's 30s reference preauthorization. Quote/debit match JS.
      WHEN json_extract(NEW.params,'$.type')='video'
       AND json_extract(NEW.params,'$.engine')='seedance'
       AND json_extract(NEW.params,'$.mode')='reference'
       AND json_extract(NEW.params,'$.model')='bytedance/seedance-2.5/reference-to-video'
       AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
       AND json_extract(NEW.params,'$.referenceFixedChargeVersion')='reference-seconds-v1'
       AND json_type(NEW.params,'$.referenceBillableVideoSeconds')='integer'
       AND json_extract(NEW.params,'$.referenceBillableVideoSeconds') BETWEEN 2 AND 30
       AND json_type(NEW.params,'$.duration')='integer'
       AND json_extract(NEW.params,'$.duration') BETWEEN 4 AND 30
      THEN MAX(7,CAST((
        NEW.estimate_microusd * 160 *
         (json_extract(NEW.params,'$.referenceBillableVideoSeconds')+json_extract(NEW.params,'$.duration'))
         + 1000000*(30+json_extract(NEW.params,'$.duration')) - 1
        ) / (1000000*(30+json_extract(NEW.params,'$.duration'))) AS INTEGER))
      -- New retail Transform: customer pays once for VERIFIED source seconds.
      -- The quoted provider maximum remains in jobs.estimate_microusd for the
      -- owner's SpicyAPI preauthorization, budget checks and cost reporting.
      WHEN json_extract(NEW.params,'$.type')='video'
       AND json_extract(NEW.params,'$.provider')='spicy'
       AND json_extract(NEW.params,'$.engine')='seedance'
       AND json_extract(NEW.params,'$.mode')='transform'
       AND json_extract(NEW.params,'$.model')='bytedance/seedance-2.5/video-edit'
       AND json_extract(NEW.params,'$.transformFixedChargeVersion')='source-seconds-v1'
       AND json_type(NEW.params,'$.transformBillableSeconds')='integer'
       AND json_extract(NEW.params,'$.transformBillableSeconds') BETWEEN 4 AND 30
      THEN MAX(7,CAST((NEW.estimate_microusd * 160 *
       json_extract(NEW.params,'$.transformBillableSeconds') + 29999999) / 30000000 AS INTEGER))
      ELSE MAX(7,CAST((
        NEW.estimate_microusd *
        CASE
          WHEN json_extract(NEW.params,'$.type')='video'
           AND json_extract(NEW.params,'$.engine')='seedance15'
           AND json_extract(NEW.params,'$.resolution')='720p'
           AND json_type(NEW.params,'$.audio')='false'
           AND json_extract(NEW.params,'$.model') IN ('bytedance/seedance-1.5-pro/image-to-video','bytedance/seedance-1.5-pro/text-to-video')
           AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
          THEN 300
          WHEN json_extract(NEW.params,'$.type')='video'
           AND json_extract(NEW.params,'$.engine')='wan'
           AND json_extract(NEW.params,'$.resolution')='1080p'
           AND json_extract(NEW.params,'$.model') IN ('alibaba/wan-3.0/image-to-video','alibaba/wan-3.0/reference-to-video')
           AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
          THEN 388
          WHEN json_extract(NEW.params,'$.type')='video'
           AND json_extract(NEW.params,'$.engine')='seedance15'
           AND json_extract(NEW.params,'$.model') IN ('bytedance/seedance-1.5-pro/image-to-video','bytedance/seedance-1.5-pro/text-to-video')
           AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
          THEN 320
          WHEN json_extract(NEW.params,'$.type')='video'
           AND json_extract(NEW.params,'$.engine')='seedance'
           AND json_extract(NEW.params,'$.model') IN ('bytedance/seedance-2.5/image-to-video','bytedance/seedance-2.5/reference-to-video','bytedance/seedance-2.5/text-to-video','bytedance/seedance-2.5/video-extend','bytedance/seedance-2.5/video-edit')
           AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
          THEN 160
          WHEN json_extract(NEW.params,'$.type')='video'
           AND json_extract(NEW.params,'$.engine')='seedance4k'
           AND json_extract(NEW.params,'$.model')='bytedance/seedance-2.5-spicy/image-to-video'
           AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
          THEN 190
          ELSE 460
        END + 999999
      ) / 1000000 AS INTEGER))
    END,
  'generation','job:'||NEW.id,NEW.created_at);
END;


-- Reject malformed tagged reference-video jobs instead of falling back to the
-- vendor's entire maximum. The stored quote amount remains owner liability.
DROP TRIGGER IF EXISTS lab_reference_fixed_price_validity;
CREATE TRIGGER lab_reference_fixed_price_validity BEFORE INSERT ON jobs
WHEN NEW.state<>'draft' AND EXISTS(SELECT 1 FROM lab_customers WHERE id=NEW.owner_id)
 AND json_valid(NEW.params)
 AND json_extract(NEW.params,'$.referenceFixedChargeVersion')='reference-seconds-v1'
 AND NOT (
   json_extract(NEW.params,'$.type')='video'
   AND json_extract(NEW.params,'$.engine')='seedance'
   AND json_extract(NEW.params,'$.mode')='reference'
   AND json_extract(NEW.params,'$.model')='bytedance/seedance-2.5/reference-to-video'
   AND COALESCE(json_extract(NEW.params,'$.provider'),'') NOT IN ('fal','higgsfield')
   AND json_type(NEW.params,'$.referenceVideoIds')='array'
   AND json_array_length(NEW.params,'$.referenceVideoIds') BETWEEN 1 AND 10
   AND json_type(NEW.params,'$.referenceBillableVideoSeconds')='integer'
   AND json_extract(NEW.params,'$.referenceBillableVideoSeconds') BETWEEN 2 AND 30
   AND json_type(NEW.params,'$.duration')='integer'
   AND json_extract(NEW.params,'$.duration') BETWEEN 4 AND 30
   AND NEW.estimate_microusd BETWEEN 1 AND 40000000
 )
BEGIN
 SELECT RAISE(ABORT,'Invalid Reference video fixed retail quote; nothing submitted');
END;
-- Any previous output-seconds-v1 quotes must not settle using an unsafe
-- discount. Worker also rejects them before provider submission.
DROP TRIGGER IF EXISTS lab_extend_fixed_price_validity;
DROP TRIGGER IF EXISTS lab_extend_unverified_discount_guard;
CREATE TRIGGER lab_extend_unverified_discount_guard BEFORE INSERT ON jobs
WHEN NEW.state<>'draft'
 AND json_valid(NEW.params)
 AND json_extract(NEW.params,'$.engine')='seedance'
 AND json_extract(NEW.params,'$.mode')='extend'
 AND json_extract(NEW.params,'$.extendFixedChargeVersion')='output-seconds-v1'
BEGIN
 SELECT RAISE(ABORT,'Old Extend discounted quote is not verified; review a fresh maximum-priced quote');
END;


-- Reject forged or stale fixed-price tags instead of silently falling back to
-- the supplier's 60s maximum and incorrectly debiting customers.
DROP TRIGGER IF EXISTS lab_spicy_video_upscale_price_validity;
CREATE TRIGGER lab_spicy_video_upscale_price_validity BEFORE INSERT ON jobs
WHEN NEW.state<>'draft' AND EXISTS(SELECT 1 FROM lab_customers WHERE id=NEW.owner_id)
 AND json_valid(NEW.params)
 AND json_extract(NEW.params,'$.spicyUpscaleFixedPriceVersion')='source-seconds-v1'
 AND NOT (
   json_extract(NEW.params,'$.type')='video'
   AND json_extract(NEW.params,'$.provider')='spicy'
   AND json_extract(NEW.params,'$.engine')='video-upscale'
   AND json_extract(NEW.params,'$.mode')='upscale'
   AND json_extract(NEW.params,'$.videoUpscaleEngine')='spicy'
   AND json_extract(NEW.params,'$.model')='spicyapi/video-upscaler-v1/upscale'
   AND json_extract(NEW.params,'$.resolution') IN ('720p','1080p','2k','4k')
   AND json_type(NEW.params,'$.spicyUpscaleBillableSeconds')='integer'
   AND json_extract(NEW.params,'$.spicyUpscaleBillableSeconds') BETWEEN 3 AND 60
   AND json_extract(NEW.params,'$.duration') > json_extract(NEW.params,'$.spicyUpscaleBillableSeconds')-1
   AND json_extract(NEW.params,'$.duration') <= json_extract(NEW.params,'$.spicyUpscaleBillableSeconds')
   AND NEW.estimate_microusd >= json_extract(NEW.params,'$.spicyUpscaleBillableSeconds') *
       CASE WHEN json_extract(NEW.params,'$.resolution') IN ('720p','1080p') THEN 6000
            WHEN json_extract(NEW.params,'$.resolution')='2k' THEN 12000 ELSE 24000 END
   AND NEW.estimate_microusd <= 60 *
       CASE WHEN json_extract(NEW.params,'$.resolution') IN ('720p','1080p') THEN 6000
            WHEN json_extract(NEW.params,'$.resolution')='2k' THEN 12000 ELSE 24000 END
 )
BEGIN SELECT RAISE(ABORT,'Invalid SpicyAPI video upscale fixed retail quote; nothing submitted'); END;

INSERT OR IGNORE INTO lab_migrations(id,applied_at)
 VALUES('0068-spicy-upscale-source-seconds',CAST(strftime('%s','now') AS INTEGER)*1000);
-- One-time release trigger Teran Studio: SQL debit/guard statements unchanged; guarded production release performs audited migration before Worker deploy.
