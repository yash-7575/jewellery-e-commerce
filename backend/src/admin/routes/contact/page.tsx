import { defineRouteConfig } from "@medusajs/admin-sdk";
import { EnvelopeSolid } from "@medusajs/icons";
import { Badge, Button, Container, Heading, Table, Text } from "@medusajs/ui";
import { useCallback, useEffect, useState } from "react";

interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

const ContactInquiriesPage = () => {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/admin/contact", { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to load inquiries (${res.status})`);
      const data = await res.json();
      setMessages(data.contact_messages ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const toggleRead = async (record: ContactMessageRecord) => {
    await fetch(`/admin/contact/${record.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ is_read: !record.is_read }),
    });
    void loadMessages();
  };

  const removeMessage = async (id: string) => {
    await fetch(`/admin/contact/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    void loadMessages();
  };

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h1">Contact Inquiries</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Customer notes submitted via the SanShubh Alankar storefront contact page
          </Text>
        </div>
        <Button size="small" variant="secondary" onClick={loadMessages}>
          Refresh
        </Button>
      </div>

      <div className="px-6 py-4">
        {loading && <Text size="small">Loading inquiries...</Text>}
        {error && (
          <Text size="small" className="text-ui-fg-error">
            {error}
          </Text>
        )}
        {!loading && !error && messages.length === 0 && (
          <Text size="small" className="text-ui-fg-subtle">
            No customer inquiries yet.
          </Text>
        )}

        {!loading && messages.length > 0 && (
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Status</Table.HeaderCell>
                <Table.HeaderCell>Sender</Table.HeaderCell>
                <Table.HeaderCell>Subject &amp; Message</Table.HeaderCell>
                <Table.HeaderCell>Received</Table.HeaderCell>
                <Table.HeaderCell className="text-right">Actions</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {messages.map((msg) => (
                <Table.Row key={msg.id}>
                  <Table.Cell>
                    <Badge color={msg.is_read ? "grey" : "green"}>
                      {msg.is_read ? "Read" : "Unread"}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="font-medium">{msg.name}</div>
                    <div className="text-ui-fg-subtle text-xs">{msg.email}</div>
                    {msg.phone && (
                      <div className="text-ui-fg-subtle text-xs">{msg.phone}</div>
                    )}
                  </Table.Cell>
                  <Table.Cell className="max-w-md">
                    {msg.subject && <div className="font-medium">{msg.subject}</div>}
                    <div className="text-ui-fg-subtle whitespace-pre-wrap text-xs">
                      {msg.message}
                    </div>
                  </Table.Cell>
                  <Table.Cell className="text-xs">
                    {new Date(msg.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </Table.Cell>
                  <Table.Cell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="small"
                        variant="secondary"
                        onClick={() => toggleRead(msg)}
                      >
                        {msg.is_read ? "Mark unread" : "Mark read"}
                      </Button>
                      <Button
                        size="small"
                        variant="danger"
                        onClick={() => removeMessage(msg.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        )}
      </div>
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "Contact Inquiries",
  icon: EnvelopeSolid,
});

export default ContactInquiriesPage;
