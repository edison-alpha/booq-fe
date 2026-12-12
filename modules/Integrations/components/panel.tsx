"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useUpdateIntegration } from "@/lib/api/resources";
import { useUi } from "@/lib/stores/ui-store";
import { Button, IconButton } from "@/components/button/button";
import { Icon } from "@/components/icon/icon";
import { Logo } from "@/components/icon/logo";
import { Segmented } from "@/components/tabs/segmented";
import { Toggle } from "@/components/toggle/toggle";
import { Card } from "@/components/card/card";
import type { Item } from "@/modules/Integrations/@types/type";
import { LOGO, PANEL_TABS } from "@/modules/Integrations/utils/constant";
import { UsedBy } from "@/modules/Integrations/components/used-by";

export function Panel({
  x,
  onClose,
  detailLink = true,
}: {
  x: Item;
  onClose?: () => void;
  detailLink?: boolean;
}) {
  const router = useRouter();
  const upd = useUpdateIntegration();
  const openModal = useUi((u) => u.openModal);
  const [tab, setTab] = useState<(typeof PANEL_TABS)[number]>("Permissions");
  const [perm, setPerm] = useState(true);
  const toggle = () =>
    upd.mutate(
      { id: x.id, enabled: !x.on },
      { onSuccess: () => toast.success(`${x.name} ${x.on ? "disconnected" : "connected"}.`) },
    );
  const perms = x.social
    ? ["Read posts and stats", "Publish posts you approve", "Read and reply to comments"]
    : x.group === "AI models"
      ? ["Write scripts and captions", "Use your brand voice", "Spend up to your daily budget"]
      : ["Read files you pick", "Create events and pages"];
  return (
    <Card className="h-fit">
      <div className="flex items-center gap-3">
        <Logo
          name={LOGO[x.id] ?? x.id}
          size={36}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <b>{x.name}</b>
          <span className="text-xs text-t3">{x.group}</span>
        </div>
        {onClose && (
          <IconButton
            icon="close"
            label="Close panel"
            tone="plain"
            small
            onClick={onClose}
          />
        )}
      </div>
      <Segmented
        label="Panel"
        value={tab}
        onChange={setTab}
        options={PANEL_TABS.map((t) => ({ value: t, label: t }))}
      />
      {tab === "Permissions" &&
        perms.map((t, i) => (
          <div
            key={t}
            className="flex items-center gap-2.5 text-[13px]"
          >
            <Icon
              name="check"
              size={15}
              className="text-green"
            />
            <span className="flex-1">{t}</span>
            {i === 2 && (
              <Toggle
                label={t}
                checked={perm}
                onChange={setPerm}
              />
            )}
          </div>
        ))}
      {tab === "Settings" && (
        <>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`used-${x.id}`}
              className="text-xs font-medium text-t3"
            >
              Used by
            </label>
            <UsedBy
              id={`used-${x.id}`}
              first={x.group === "AI models" ? "Script Studio, Agent" : "Composer, Calendar"}
            />
          </div>
          <span className="text-xs text-t3">
            {x.on ? "Connected by Arya" : "Not connected yet"}
          </span>
        </>
      )}
      {tab === "Logs" &&
        (x.on
          ? [
              ["Synced", "2 min ago"],
              ["Used by agent", "1 h ago"],
              ["Connected", "Nov 2"],
            ]
          : [["No activity", ""]]
        ).map(([t, w]) => (
          <div
            key={t}
            className="flex text-[13px]"
          >
            <span className="flex-1">{t}</span>
            <span className="text-t3">{w}</span>
          </div>
        ))}
      {x.social ? (
        x.on && x.accountId ? (
          <Button
            icon="arrowRight"
            onClick={() => router.push(`/accounts/${x.accountId}`)}
          >
            Manage in Accounts
          </Button>
        ) : (
          <Button
            variant="primary"
            icon="plug"
            onClick={() => openModal("connect", x.id)}
          >
            Connect {x.name}
          </Button>
        )
      ) : x.on ? (
        <Button
          icon="close"
          className="text-red"
          onClick={toggle}
        >
          Disconnect
        </Button>
      ) : (
        <Button
          variant="primary"
          icon="plug"
          onClick={toggle}
        >
          Connect
        </Button>
      )}
      {detailLink && (
        <Link
          href={`/integrations/${x.id}`}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-s2 text-sm font-medium hover:bg-s3"
        >
          <Icon
            name="arrowUpRight"
            size={16}
          />
          Open details
        </Link>
      )}
    </Card>
  );
}
