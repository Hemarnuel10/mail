

document.addEventListener('DOMContentLoaded', function() {

  // window.onpopstate = function(event) {
  // const page = event.state?.page || 'inbox';
  // load_mailbox(page);
  // };

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // to sumbit the composed mail
  document.querySelector('#compose-form').addEventListener('submit', send_mail);

  // By default, load the inbox
  load_mailbox('inbox');

  // //Change the url
  // document.querySelectorAll('.views').forEach(button => {
  //   button.onclick = function() {
  //     const page = this.dataset.page;
  //     history.pushState({page: page}, "",`/${page}`);
  //     showpage(page);
  //   }
  // });
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#content-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';
}

function load_mailbox(mailbox) {

  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#content-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';

  // Show the mailbox name
 document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

 // get the sender and the mail info
 fetch(`/emails/${mailbox}`)
 .then(response => response.json())
 .then(emails => {
    // Print email
    console.log(emails);

  // // Looping the emails.
  emails.forEach(Email => {

    // Creating a new div to display the mail info
      const NewMail = document.createElement('div');
      NewMail.className = 'list-group-item';

       //Change color based on read status
      if (Email.read) {
        NewMail.classList.add('read');
      }

      NewMail.innerHTML = `
        <h6>Sender: ${Email.sender}</h6>
        <h5>Subject: ${Email.subject}</h5>
        <p>${Email.timestamp}</p>
      `;

      // To view the content of the mail
      NewMail.addEventListener('click', function() {
        load_email(Email.id, mailbox)

       console.log('This element has been clicked!')
      });
      document.querySelector('#emails-view').append(NewMail);
  })

  });

}

function load_email(id, mailbox) {

    // Hide other views
    document.querySelector('#emails-view').style.display = 'none';
    document.querySelector('#compose-view').style.display = 'none';

    // Show email view
    document.querySelector('#content-view').style.display = 'block';

    // Fetch single email
    fetch(`/emails/${id}`)
    .then(response => response.json())
    .then(email => {

    if (!email.read) {
      fetch(`/emails/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ read: true })
        });
      }

      const showArchiveBtn = mailbox !== 'sent';

      document.querySelector('#content-view').innerHTML = `
        <h3>${email.subject}</h3>
        <p><strong>From:</strong> ${email.sender}</p>
        <p><strong>To:</strong> ${email.recipients}</p>
        <p><strong>Timestamp:</strong> ${email.timestamp}</p>
        <button id="reply-btn" class="btn btn-primary">Reply</button>
        <hr>
        <p>${email.body}</p>
        ${showArchiveBtn ? `
        <button id="archive-btn" class="btn btn-sm btn-outline-secondary">
          ${email.archived ? 'Unarchive' : 'Archive'}
        </button>` : ''}
    `;

      // Auto fill the reply field
      document.querySelector('#reply-btn').addEventListener('click', function () {

        compose_email();

        document.querySelector('#compose-recipients').value = email.sender;

        const subject = email.subject.startsWith('Re:')
          ? email.subject
          : `Re: ${email.subject}`;

        document.querySelector('#compose-subject').value = subject;

        document.querySelector('#compose-body').value =
      `On ${email.timestamp} ${email.sender} wrote:
      ${email.body}

      `;

      });

      if (showArchiveBtn) {
        document.querySelector('#archive-btn').addEventListener('click', function() {
          fetch(`/emails/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ archived: !email.archived })
          })
          .then(() => load_mailbox('inbox'));
        });
      }

    });
}




function send_mail(event) {
  event.preventDefault();

  //store mail content
  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;

  //send mail content to backend
  fetch('/emails', {
    method: 'POST',
    body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body
    })
  })
  .then(response => response.json())
  .then(result => {
      // Print result
      console.log(result);
      load_mailbox('sent')
  });
  }


