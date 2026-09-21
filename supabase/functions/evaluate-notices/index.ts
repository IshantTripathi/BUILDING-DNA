// Supabase Edge Function: evaluate-notices
// Scheduled via pg_cron or HTTP invocation to evaluate municipal compliance rules server-side.
// Deploy via: supabase functions deploy evaluate-notices

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const today = new Date().toISOString().split('T')[0];
    let noticesCreated = 0;

    // 1. Evaluate Overdue Inspections
    const { data: overdueInspections } = await supabase
      .from('inspections')
      .select('id, building_id, next_inspection_date, inspection_type')
      .lt('next_inspection_date', today);

    if (overdueInspections) {
      for (const insp of overdueInspections) {
        // Check for existing unresolved notice
        const { data: existing } = await supabase
          .from('notices')
          .select('id')
          .eq('building_id', insp.building_id)
          .eq('trigger_source', 'Inspection Overdue')
          .eq('trigger_ref_id', insp.id)
          .neq('status', 'Resolved')
          .maybeSingle();

        if (!existing) {
          await supabase.from('notices').insert({
            notice_code: `NOT-${Date.now().toString().slice(-6)}`,
            building_id: insp.building_id,
            inspection_id: insp.id,
            type: insp.inspection_type || 'Structural Compliance',
            severity: 'Attention',
            title: 'Statutory inspection overdue',
            description: `Scheduled periodic inspection for building lapsed on ${insp.next_inspection_date}.`,
            trigger_source: 'Inspection Overdue',
            trigger_ref_id: insp.id,
            recommended_action: 'Schedule authorized structural audit engineer.',
            status: 'Open'
          });
          noticesCreated++;
        }
      }
    }

    // 2. Evaluate Overdue Maintenance
    const { data: overdueMaintenance } = await supabase
      .from('maintenance')
      .select('id, building_id, next_check_date, description, category')
      .lt('next_check_date', today)
      .in('status', ['Scheduled', 'In Progress']);

    if (overdueMaintenance) {
      for (const mnt of overdueMaintenance) {
        const { data: existing } = await supabase
          .from('notices')
          .select('id')
          .eq('building_id', mnt.building_id)
          .eq('trigger_source', 'Maintenance Overdue')
          .eq('trigger_ref_id', mnt.id)
          .neq('status', 'Resolved')
          .maybeSingle();

        if (!existing) {
          await supabase.from('notices').insert({
            notice_code: `NOT-${Date.now().toString().slice(-6)}`,
            building_id: mnt.building_id,
            type: `${mnt.category} Maintenance`,
            severity: 'Attention',
            title: 'Maintenance overdue',
            description: `Scheduled maintenance (${mnt.description}) lapsed on ${mnt.next_check_date}.`,
            trigger_source: 'Maintenance Overdue',
            trigger_ref_id: mnt.id,
            recommended_action: 'Contact registered maintenance contractor to verify completion.',
            status: 'Open'
          });
          noticesCreated++;
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, noticesCreated, evaluatedAt: new Date().toISOString() }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
