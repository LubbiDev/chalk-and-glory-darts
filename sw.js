// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v254';
const CACHE_TAG = 'v=254';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/mags_neutral.webp":"96b183beef7abee1841e56203e27c1e84f61559173668fbc2bb4ec19c23d1ce7","assets/cast/nev_neutral.webp":"32eae937f5030e5b466c1e26f3eebaec18509705718680c4dea55334e5dfc6c6","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/ash.webp":"6d91a589738b108c84b12e3408306dd5949d4e37381ee5c99c059d7f16818022","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/bert.webp":"45e7f8f8bca852b6294834b3e26ff53b4044a2288acd34c49698281b54b4b94a","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dai.webp":"4e802dcc4e885328e3e54aca5eaa6e80dd648ec44990f08b56166822058d89a5","assets/exhibition/del.webp":"5669e1fc6e3d74dac970baf845f8acbc5f291fbf5095eb4673805c0dbfd14f1c","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flint.webp":"364571aa97474c7d2bfafec2b7c26b678b56b8b1821c19781f6a5c78e4a0c7aa","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/fuse.webp":"364e5fde5b4196ed0821a0b6c33c32103edf1b0a4667beb7a0cdbaea2ce6881b","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/graham.webp":"d742ab8540d052a8216eb45d759c358161cfca38af36cde0ec758a1b65950a6e","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/hugh.webp":"e548c100538ded72454bb446ee670cf9edad8ddd8ed1e74f09d39c1a2c285128","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joost.webp":"8782890045a4b4212df8f2eb6d5dbc4db9caa986307d7c9ef6f337ae89db9320","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kip.webp":"ac96ae125523fb5aa8c22014d95981ce409f360660534587e7e30c202de0a82a","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/lee.webp":"36a57773c2f5e3450ff43a8121e337eca7ae0eb0b4215c3d5ef02fa4adc22f30","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/ollie.webp":"128d9103761328996aeb7000eaad1f21a16db44013bd906a5019db6df1c2c3bc","assets/exhibition/oz.webp":"6bb9799c3c59110bd4648def09430c356080aa56394d135922f720bcb2fc1883","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tank.webp":"0d9c1c1e2e7d2071626d7f2e47b1c3bd7ff99893b035e646a7bd9b30f2ed3cf8","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"ca6bbb9049188c2ad53193e5bdf2ca7e7a11b69bac607ed4bffaba122ca527bd","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/matchroom/welcome-ballroom.mp3":"089e85268b9b21e6d1e0326292a2b1007aac71d9472b1cf81b9d3d46557f63b3","assets/matchroom/welcome-palace.mp3":"1d34192b3804351b59e1069b462e913ddd5c9575605b17c4f3f14884f6c036d4","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/oche.css":"4b28b46124a36bd4fa3aa2ad28cb956b7ad6509255edea2211efb3b75cc69d47","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/trophies/atlantic.webp":"ed8c983124e4cf28e8b90005995b0d5fee21ddc6a6462aa7b29aaa230575d053","assets/trophies/clash.webp":"cdb2935e494bdabd348ba1ff542151a0bd0bb3737143d025945c6ec83f2850a1","assets/trophies/club.webp":"46d88a853656ef2008c7b8adfeb32e12e6ff1d962f69c0030f0fd9b53035bfca","assets/trophies/cricket.webp":"6b795b5fb92cea905d16865b348c1f5dff14bab2e3dbbb4ce58e8b7aa8786520","assets/trophies/cup.webp":"012ea7b4eec3bd9e709358820e2673abe3d0290ab19682aaf6f2c229f78ac9cf","assets/trophies/dortmund.webp":"52884f4b0e83d2e4a8b455f22e0f3baac0df2377ba1a8bbb98d3bd344e6582d0","assets/trophies/duos.webp":"80854d264baa0539587cda10b99e424e5ed41977fb8a9f5843a2f34fbaef162f","assets/trophies/e1.webp":"1e5e10e1c264c7415bf6f56a01b3e1ad086a68921e54c12985956ef151bea80a","assets/trophies/e2.webp":"ac60d8a52c0c8857c9fc3491ae3462d074aa41cc17bd66df5ce9223b35a17f99","assets/trophies/e3.webp":"5136fa2cbd980298ce2106115399219d3998fb6d06bbc4e65b81163f4cf84446","assets/trophies/e4.webp":"11d6879d506270dd453cbbd368533ea2b7865c21556c2b8215b3d6b9b2d58b61","assets/trophies/e5.webp":"fb2e8caed4d540692a1131ec9a4b67175660747a96da623e1ac47808c88959cd","assets/trophies/e6.webp":"7300c80361bb9262c3b3033d62fb630e32ea7d7ba8c7639a6233c47dc3453761","assets/trophies/final.webp":"032b9336f8451e79df195a9e2ae6a0291a1fe9493de2fc9df78f1fecf9bdac3e","assets/trophies/fish.webp":"df94e3a75daddb5fc0f864108e4857353e849e5a6eda7991bb5ac159bd6e8517","assets/trophies/games.webp":"68d3923f82b2a6305ac2881d40f693e396ce6136b0f982090150f9eb6debccab","assets/trophies/gp.webp":"66a5be1755f90671920674b1894a870681889b5d57918a5af3b77356f0efd21b","assets/trophies/lake.webp":"69c3b051f17085eecc6dbc705b4e95e5dfd7baf60ac43b89134542a42c257705","assets/trophies/masters.webp":"4c5463053202ac01017e371d03ec8457a26c0c324ae36140ecb528cf23c1f611","assets/trophies/matchplay.webp":"e0fb0bc8022d81e4ae1b68d2ea5cdaba890316e83b4f9d25d1c75897ff72bf8c","assets/trophies/n12.webp":"2007d7553fab02e408f5752a751cb7f403673267fd51adce43e16a3f8c5685b2","assets/trophies/open.webp":"0a6c8928b03862fb2c7de2cc960e5bc1aa914bf8dbab9d83e57fdfc1601872c9","assets/trophies/p1.webp":"1dae3f44b4042435fde7d2f72aea2c35c588574c58bca00920f26ef393eddef9","assets/trophies/p2.webp":"a6dd37e6826bddcf6e017138c8def95c95d605890821d13625a7726af9fdca45","assets/trophies/p3.webp":"b36f32f94d293cbbab851d7da6ed36aa8edbc220b7190935e712aade35094065","assets/trophies/p4.webp":"e6d6bd29c6a6a811af96cce9eb52311261d3cf05ad171bea777f12108c0d10b5","assets/trophies/queue.webp":"005266970fadf8b5322d3f6ade494acb76c973f48ed564d5576844072658bf02","assets/trophies/salzburg.webp":"76d148ee2627171c353090af2d0a0ec4ba01601bba4d3eaec745d6db3cc42e4c","assets/trophies/skills.webp":"6606e1d43d4b34a9e92f9f6fffca7cfee27a340cb2d218342677a4aedf2191c1","assets/trophies/slam.webp":"0efdba10539ee8779c9ca2a5dd2b0db1e1ba85431a3aafe2111d300230c1d697","assets/trophies/women.webp":"ece9b9c4a44a607f777a1e8cf7163a94f35ff2ddb7177c626bef632bc01427c7","assets/voice-digests.json":"d8b6fd8cf56a5d282007c8d44854f2ecc377da71fcaa66a80506d97b4909d45c","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/main.mjs":"830e3147631f75e64e3ba234b26174ddd1a674b62a3c9f6625b867d69fa95d9e","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './assets/trophies/atlantic.webp?v=254',
  './assets/trophies/clash.webp?v=254',
  './assets/trophies/club.webp?v=254',
  './assets/trophies/cricket.webp?v=254',
  './assets/trophies/cup.webp?v=254',
  './assets/trophies/dortmund.webp?v=254',
  './assets/trophies/duos.webp?v=254',
  './assets/trophies/e1.webp?v=254',
  './assets/trophies/e2.webp?v=254',
  './assets/trophies/e3.webp?v=254',
  './assets/trophies/e4.webp?v=254',
  './assets/trophies/e5.webp?v=254',
  './assets/trophies/e6.webp?v=254',
  './assets/trophies/final.webp?v=254',
  './assets/trophies/fish.webp?v=254',
  './assets/trophies/games.webp?v=254',
  './assets/trophies/gp.webp?v=254',
  './assets/trophies/lake.webp?v=254',
  './assets/trophies/masters.webp?v=254',
  './assets/trophies/matchplay.webp?v=254',
  './assets/trophies/n12.webp?v=254',
  './assets/trophies/open.webp?v=254',
  './assets/trophies/p1.webp?v=254',
  './assets/trophies/p2.webp?v=254',
  './assets/trophies/p3.webp?v=254',
  './assets/trophies/p4.webp?v=254',
  './assets/trophies/queue.webp?v=254',
  './assets/trophies/salzburg.webp?v=254',
  './assets/trophies/skills.webp?v=254',
  './assets/trophies/slam.webp?v=254',
  './assets/trophies/women.webp?v=254',
  './index.html',
  './oche_light.html',
  './vendor/three/three.module.min.mjs?v=254',
  './manifest.webmanifest',
  './assets/oche.css?v=254',
  './assets/matchroom/booth/pair.webp?v=254',
  './assets/matchroom/booth/gallery.webp?v=254',
  './assets/coaching/three-throws.mp4',
  './assets/matchroom/film-nine.webp',
  './assets/matchroom/film-wire.webp',
  './assets/matchroom/film-comeback.webp',
  './assets/matchroom/boards.webp',
  './assets/matchroom/palace.webp',
  './assets/matchroom/masters.webp',
  './assets/matchroom/blackpool.webp',
  './assets/matchroom/copper.webp',
  './assets/matchroom/coast.webp',
  './assets/matchroom/europe.webp',
  './assets/matchroom/tokyo.webp',
  './assets/matchroom/vegas.webp',
  './assets/matchroom/case.webp',
  './assets/matchroom/gallery.webp',
  './assets/matchroom/grandstand.webp',
  './assets/matchroom/ballroom.webp',
  './assets/matchroom/skytower.webp',
  './assets/matchroom/social.webp',
  './assets/matchroom/marquee.webp',
  './assets/matchroom/pavilion.webp',
  './assets/matchroom/entrance.webp',
  './assets/matchroom/podium.webp',
  './assets/matchroom/trophy.webp',
  './assets/matchroom/medals.webp',
  './assets/matchroom/honours.webp',
  './assets/matchroom/tour.webp',
  './assets/players/lineup-01.webp?v=254',
  './assets/players/lineup-02.webp?v=254',
  './assets/players/lineup-03.webp?v=254',
  './assets/players/lineup-04.webp?v=254',
  './assets/players/lineup-05.webp?v=254',
  './assets/players/lineup-06.webp?v=254',
  './assets/players/lineup-07.webp?v=254',
  './assets/players/lineup-08.webp?v=254',
  './assets/players/lineup-09.webp?v=254',
  './assets/players/lineup-10.webp?v=254',
  './assets/players/lineup-11.webp?v=254',
  './assets/players/dot.webp?v=254',
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  './assets/exhibition/sal.webp?v=254',
  './assets/exhibition/silk.webp?v=254',
  './assets/exhibition/dot.webp?v=254',
  './assets/exhibition/flash.webp?v=254',
  './assets/exhibition/kit.webp?v=254',
  './assets/exhibition/ice.webp?v=254',
  './assets/exhibition/gauge.webp?v=254',
  './assets/exhibition/chip.webp?v=254',
  './assets/exhibition/rory.webp?v=254',
  './assets/exhibition/len.webp?v=254',
  './assets/exhibition/mo.webp?v=254',
  './assets/exhibition/nell.webp?v=254',
  './assets/exhibition/marge.webp?v=254',
  './assets/exhibition/pip.webp?v=254',
  './assets/exhibition/brock.webp?v=254',
  './assets/exhibition/ida.webp?v=254',
  './assets/exhibition/reg.webp?v=254',
  './assets/exhibition/vera.webp?v=254',
  './assets/exhibition/basil.webp?v=254',
  './assets/exhibition/ezra.webp?v=254',
  './assets/exhibition/dino.webp?v=254',
  './assets/exhibition/nora.webp?v=254',
  './assets/exhibition/eli.webp?v=254',
  './assets/exhibition/pearl.webp?v=254',
  './assets/exhibition/rhea.webp?v=254',
  './assets/exhibition/frank.webp?v=254',
  './assets/exhibition/gus.webp?v=254',
  './assets/exhibition/ada.webp?v=254',
  './assets/exhibition/raf.webp?v=254',
  './assets/exhibition/pat.webp?v=254',
  './assets/exhibition/stan.webp?v=254',
  './assets/exhibition/ivy.webp?v=254',
  './assets/exhibition/vito.webp?v=254',
  './assets/exhibition/flo.webp?v=254',
  './assets/exhibition/tess.webp?v=254',
  './assets/exhibition/alf.webp?v=254',
  './assets/exhibition/joy.webp?v=254',
  './assets/exhibition/lex.webp?v=254',
  './assets/exhibition/remy.webp?v=254',
  './assets/exhibition/zap.webp?v=254',
  './assets/exhibition/sid.webp?v=254',
  './assets/exhibition/riff.webp?v=254',
  './assets/exhibition/bert.webp?v=254',
  './assets/exhibition/del.webp?v=254',
  './assets/exhibition/flint.webp?v=254',
  './assets/exhibition/kip.webp?v=254',
  './assets/exhibition/tank.webp?v=254',
  './assets/exhibition/hugh.webp?v=254',
  './assets/exhibition/lee.webp?v=254',
  './assets/exhibition/oz.webp?v=254',
  './assets/exhibition/joost.webp?v=254',
  './assets/exhibition/fuse.webp?v=254',
  './assets/exhibition/graham.webp?v=254',
  './assets/exhibition/dai.webp?v=254',
  './assets/exhibition/ollie.webp?v=254',
  './assets/exhibition/ash.webp?v=254',
  './assets/matchroom/sunday.webp?v=254',
  './assets/matchroom/league.webp?v=254',
  './assets/matchroom/arena.webp',
  './assets/matchroom/arena.webp?v=254',
  './assets/cast/nev_neutral.webp?v=254',
  './assets/cast/mags_neutral.webp?v=254',
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  './assets/matchroom/snug.webp?v=254',
  './assets/matchroom/anton.woff2',
  './assets/matchroom/barlow-condensed.woff2',
  './assets/matchroom/manrope.woff2',
  './assets/matchroom/caveat.woff2',
  './assets/matchroom/fraunces.woff2',
  './assets/matchroom/jetbrains-mono.woff2',
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  './assets/matchroom/walnut.webp?v=254',
  './assets/voice-digests.json',
  './src/main.mjs?v=254',
  './assets/music/ambience/crowd.mp3?v=254',
  './assets/matchroom/terrace.mp3?v=254',
  './assets/matchroom/welcome-palace.mp3?v=254',
  './assets/matchroom/welcome-ballroom.mp3?v=254',
  './assets/cast/trev_hype.webp?v=254',
  './assets/cast/trev_neutral.webp?v=254',
  './assets/cast/trev_proud.webp?v=254',
  './assets/cast/trev_tease.webp?v=254',
  './assets/cast/kev_hype.webp?v=254',
  './assets/cast/kev_neutral.webp?v=254',
  './assets/cast/kev_proud.webp?v=254',
  './assets/cast/kev_tease.webp?v=254',
  './assets/cast/bev_hype.webp?v=254',
  './assets/cast/bev_neutral.webp?v=254',
  './assets/cast/bev_proud.webp?v=254',
  './assets/cast/bev_tease.webp?v=254',
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  './assets/rivals/big_dave.webp?v=254',
  './assets/rivals/steady_eddie.webp?v=254',
  './assets/rivals/nervy_nigel.webp?v=254',
  './assets/rivals/treble_hunter.webp?v=254',
  './assets/rivals/pub_shark.webp?v=254',
  './assets/music/a1_east_end_rhodes.mp3?v=254',
  './assets/music/a2_velvet_b3_soul.mp3?v=254',
  './assets/music/ambience/pub_ally_pally.mp3?v=254',
  './assets/music/ambience/pub_boozer.mp3?v=254',
  './assets/music/ambience/pub_league.mp3?v=254',
  './assets/music/ambience/pub_sunday.mp3?v=254',
  './assets/music/b1_sunday_acoustic.mp3?v=254',
  './assets/music/b2_mile_end_twotone.mp3?v=254',
  './assets/music/c1_velvet_80s_juke.mp3?v=254',
  './assets/music/c2_ally_pally_walkon.mp3?v=254',
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
